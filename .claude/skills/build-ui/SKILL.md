---
name: build-ui
description: Build or change a piece of Atelier's UI using its existing components and design system, then check it in the running app at phone, tablet and desktop widths.
argument-hint: <feature or change to build>
disable-model-invocation: true
---

# Build UI

Requested feature: $ARGUMENTS

If no feature is given above, ask what to build and stop. Otherwise work through the steps in order.

## 1. Inspect

- Read `docs/design-reference.md`, `src/app/globals.css`, and the page and components the feature touches, including where they are used.
- Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/`.
- Run `git status --short` so you can tell your changes from work already in progress.
- Settle in one or two sentences what will change and what will not. Ask only if the request could mean clearly different features.

## 2. Look for something to reuse

Search `src/components`, `src/lib` and the classes in `globals.css` before creating anything. In order of preference:

1. Use an existing component as it is.
2. Extend one with a small prop, if its current uses stay unchanged.
3. Create a new component, in the folder for its area (`home/`, `product/`, `site/`), or directly in `src/components` if several areas share it.

Don't copy a component to change it slightly, and don't add a UI, icon or animation library.

## 3. Build

- Use the existing tokens, shared classes, spacing and type sizes. Add a token or shared class only if nothing fits and it will be used more than once.
- Follow the patterns of neighbouring components: Server Components by default, `"use client"` only for the part that needs interaction, product data through `src/lib/catalog.ts`.
- Write mobile styles first, then the breakpoints nearby components already use (mainly `md:` and `lg:`).
- Cover the states that apply: hover, keyboard focus, empty, sold out, long text, reduced motion. Use semantic HTML, labels and alt text.
- Change only what the feature needs. No unrelated refactors, restyling, schema changes or dependencies. If the feature can't work without one, ask first.

## 4. Verify in the app

1. Use the dev server on port 3000 if it is already running. Otherwise start `pnpm dev` in the background, and stop it when you finish, checking that port 3000 is free afterwards (stopping `pnpm` can leave its `next-server` process running). Never stop a server you didn't start.
2. Take screenshots of every affected page, writing to the scratchpad directory and not the project:

   ```bash
   node ${CLAUDE_SKILL_DIR}/scripts/screenshot.mjs http://localhost:3000/ <scratchpad>/home
   ```

   It captures 375, 768, 1024 and 1440px and reports horizontal overflow, broken images, console errors and failed requests. Options: `--widths 375,1440`, `--element '<selector>'` to capture one section (full phone pages shrink too much to judge details), `--click '<selector>'` to open a panel or menu first, `--viewport` for only the visible screen (use it for panels and fixed elements). Don't use Chrome's `--window-size` for phone widths: it lays the page out at 500px.
3. Open the images with Read and look at them. Compare with neighbouring sections: alignment, spacing, cropping, wrapping, text over photos, touch target size.
4. Exercise any interaction the feature adds, including by keyboard. If you have browser tools, use them; if something can't be tested, say so in the summary.
5. If you changed a shared component, check another page that uses it.

## 5. Run the project checks

Run `pnpm lint`, `pnpm typecheck` and `pnpm build`. The build needs the database and `.env.local`; if it fails because of the environment, report that and don't work around it.

## 6. Fix

- Fix problems you can reproduce and that your change caused, then repeat the check that found them.
- Report problems that were there before, without fixing them, unless they block the feature.
- If the same problem survives three attempts, stop and explain what you found.

## 7. Summarize

Keep it short:

- What was built and where to see it.
- Files changed, and what was reused or newly created.
- What was checked (widths, interactions, commands) and the results, including failures and anything not tested.
- Existing problems you noticed but left alone.
