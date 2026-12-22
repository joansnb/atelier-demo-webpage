"use client";

import { useEffect, useSyncExternalStore } from "react";

// Loaded in the browser so that pages with a header can stay static. Kept
// outside React, so the number doesn't flash when a new page mounts its header.
let count = 0;
let latestRequest = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Call after changing the bag. */
export async function refreshBagCount() {
  const request = ++latestRequest;
  try {
    const response = await fetch("/api/bag/count");
    if (!response.ok) return;
    const data: { count: number } = await response.json();
    // A newer request may have finished first.
    if (request !== latestRequest) return;
    count = data.count;
    listeners.forEach((listener) => listener());
  } catch {
    // Keep the last known number. The bag page shows the real one.
  }
}

/** Number on the header's bag icon. Shows nothing while the bag is empty. */
export function BagCount() {
  const shown = useSyncExternalStore(
    subscribe,
    () => count,
    () => 0,
  );

  useEffect(() => {
    void refreshBagCount();
  }, []);

  if (shown === 0) return null;
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[0.625rem] leading-none font-bold text-white"
      >
        {shown > 99 ? "99+" : shown}
      </span>
      <span className="sr-only">
        , {shown} {shown === 1 ? "item" : "items"}
      </span>
    </>
  );
}
