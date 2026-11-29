import { syncQueue } from "./offline";

// Phone and laptop in step (Cassidy, Nov 29). YOU loaded everything once,
// when it opened, so an app left open in the background (the phone, a
// laptop tab) kept showing what was true then, and never what had been
// done on the other device since.
//
// Now, coming back to YOU (the app or tab shown again, or the window
// focused) after a little while away sends anything still waiting on this
// device, then tells the app to load again ("you:resume"). Nothing is shown
// while it does: what's on screen stays until the fresh copy arrives.

export const RESUME_AFTER_MS = 30 * 1000;

let lastRefresh = Date.now();
let running = false;

// Exported for the tests; `now` and `visible` stand in for the browser.
export function shouldRefresh({ now = Date.now(), visible = true, online = true, last = lastRefresh, busy = running } = {}) {
  return visible && online && !busy && now - last >= RESUME_AFTER_MS;
}

async function maybeRefresh() {
  const visible = typeof document === "undefined" || document.visibilityState === "visible";
  const online = typeof navigator === "undefined" || navigator.onLine !== false;
  if (!shouldRefresh({ visible, online })) return;
  running = true;
  lastRefresh = Date.now();
  try {
    // Changes made here first, so the other device's copy and this one agree.
    await syncQueue().catch(() => {});
    window.dispatchEvent(new CustomEvent("you:resume"));
  } finally {
    running = false;
  }
}

// A load that happened for another reason (opening, offline changes sent)
// counts too, so coming back right after doesn't load twice.
export function markRefreshed() { lastRefresh = Date.now(); }

if (typeof window !== "undefined") {
  document.addEventListener("visibilitychange", maybeRefresh);
  window.addEventListener("focus", maybeRefresh);
  // iPhone home-screen apps can come back from memory without either.
  window.addEventListener("pageshow", e => { if (e.persisted) maybeRefresh(); });
}
