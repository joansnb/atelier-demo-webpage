// Screenshots a page at real device widths and reports overflow and errors.
// Plain `chrome --window-size=375` lays the page out at 500px, so this sets the
// width through the DevTools protocol instead. Needs Node 22+ and Chrome.
//
// node screenshot.mjs <url> <output-dir> [--widths 375,768,1024,1440] [--click <selector>] [--element <selector>] [--viewport]
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    widths: { type: "string", default: "375,768,1024,1440" },
    click: { type: "string" },
    element: { type: "string" },
    viewport: { type: "boolean", default: false },
  },
});
const [url, outputDir] = positionals;
if (!url || !outputDir) {
  console.error("Usage: screenshot.mjs <url> <output-dir> [--widths 375,1440] [--click <selector>] [--element <selector>] [--viewport]");
  process.exit(1);
}

const chromePath =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

await mkdir(outputDir, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "build-ui-"));
const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--no-first-run",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);

let failed = false;
try {
  const browserUrl = await new Promise((resolve, reject) => {
    let log = "";
    chrome.on("error", reject);
    chrome.on("exit", () => reject(new Error(`Chrome exited early\n${log}`)));
    chrome.stderr.on("data", (chunk) => {
      log += chunk;
      const match = log.match(/DevTools listening on (ws:\S+)/);
      if (match) resolve(match[1]);
    });
  });
  const targets = await fetch(`http://${new URL(browserUrl).host}/json`);
  const page = (await targets.json()).find((target) => target.type === "page");
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });

  let nextId = 0;
  let problems = new Set();
  let onLoad = () => {};
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const { id, method, params, result, error } = JSON.parse(data);
    if (id) {
      const { resolve, reject } = pending.get(id);
      pending.delete(id);
      if (error) reject(new Error(error.message));
      else resolve(result);
    } else if (method === "Page.loadEventFired") {
      onLoad();
    } else if (method === "Runtime.exceptionThrown") {
      const { exception, text } = params.exceptionDetails;
      problems.add(exception?.description ?? text);
    } else if (method === "Runtime.consoleAPICalled" && params.type === "error") {
      problems.add(params.args.map((arg) => arg.value ?? arg.description).join(" "));
    } else if (method === "Network.responseReceived" && params.response.status >= 400) {
      problems.add(`${params.response.status} ${params.response.url}`);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      pending.set(++nextId, { resolve, reject });
      socket.send(JSON.stringify({ id: nextId, method, params }));
    });
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    }
    return result.value;
  };

  await Promise.all(["Page", "Runtime", "Network"].map((domain) => send(`${domain}.enable`)));

  for (const width of values.widths.split(",").map(Number)) {
    problems = new Set();
    await send("Emulation.setDeviceMetricsOverride", {
      width,
      height: width < 768 ? 812 : 900,
      deviceScaleFactor: 1,
      mobile: width < 1024,
    });
    const loaded = new Promise((resolve, reject) => {
      onLoad = resolve;
      setTimeout(() => reject(new Error(`${url} did not load within 45s`)), 45_000).unref();
    });
    const { errorText } = await send("Page.navigate", { url });
    if (errorText) throw new Error(`${url}: ${errorText}`);
    await loaded;
    await sleep(1000);

    // Scroll through the page so lazy images load, then return to the top.
    await evaluate(`(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise((resolve) => setTimeout(resolve, 150));
      }
      scrollTo({ top: 0, behavior: "instant" });
    })()`);
    if (values.click) {
      await evaluate(`(() => {
        const visible = [...document.querySelectorAll(${JSON.stringify(values.click)})]
          .find((element) => element.checkVisibility());
        if (!visible) throw new Error("No visible element matches the --click selector");
        visible.click();
      })()`);
    }
    await sleep(1000);

    const { layout, content, brokenImages } = await evaluate(`({
      layout: innerWidth,
      content: document.documentElement.scrollWidth,
      brokenImages: [...document.images]
        .filter((image) => image.complete && !image.naturalWidth && image.checkVisibility())
        .map((image) => image.currentSrc || image.src),
    })`);
    brokenImages.forEach((src) => problems.add(`Broken image: ${src}`));
    if (Math.max(layout, content) > width) {
      problems.add(`Horizontal overflow: content is ${Math.max(layout, content)}px wide`);
    }

    const { data } = await send("Page.captureScreenshot", {
      captureBeyondViewport: !values.viewport,
      ...(values.viewport ? {} : { clip: await captureArea(send, evaluate, width) }),
    });
    const file = join(outputDir, `${width}.png`);
    await writeFile(file, Buffer.from(data, "base64"));
    console.log(`${width}px ${problems.size ? "PROBLEMS" : "ok"} ${file}`);
    problems.forEach((problem) => console.log(`  - ${problem}`));
    if (problems.size) failed = true;
  }
  socket.close();
} catch (error) {
  console.error(error.message);
  failed = true;
} finally {
  if (chrome.exitCode === null && chrome.pid) {
    const exited = new Promise((resolve) => chrome.once("exit", resolve));
    chrome.kill();
    await exited;
  }
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit(failed ? 1 : 0);

async function captureArea(send, evaluate, width) {
  if (values.element) {
    const area = await evaluate(`(() => {
      const element = [...document.querySelectorAll(${JSON.stringify(values.element)})]
        .find((match) => match.checkVisibility());
      if (!element) throw new Error("No visible element matches the --element selector");
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x: x + scrollX, y: y + scrollY, width, height };
    })()`);
    return { ...area, scale: 1 };
  }
  const { cssContentSize } = await send("Page.getLayoutMetrics");
  return { x: 0, y: 0, width, height: cssContentSize.height, scale: 1 };
}
