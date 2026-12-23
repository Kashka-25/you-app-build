// Keeping every copy of YOU current: a phone that keeps the installed app
// open for days, or a laptop tab left open, would otherwise stay on the
// build it first loaded (Dec 23).
//
// Each build carries its own id (__BUILD_ID__, vite.config.js) and writes
// the same id to /version.json, which the service worker never caches.
// When YOU comes back to the screen, comes back online, or every 30 minutes
// while it's open, it asks for /version.json. A different id means a newer
// build is live: the service worker is asked to check for itself too, and
// the "fresh version" line (UpdateBanner) offers a refresh. Nothing reloads
// on its own, so nobody loses words they're in the middle of writing; a
// fresh open of the app always gets the newest build anyway.
import { useEffect, useState } from "react";

/* global __BUILD_ID__ */
export const CURRENT_BUILD = typeof __BUILD_ID__ !== "undefined" ? __BUILD_ID__ : "dev";

const EVERY_MS = 30 * 60 * 1000; // while open and on screen
const MIN_GAP_MS = 60 * 1000; // don't ask more than once a minute

// True when the live build differs from the one running here.
export function isNewerBuild(current, live) {
  return typeof live === "string" && live.length > 0 && live !== current;
}

let ready = false;
let lastCheck = 0;
const listeners = new Set();
const tell = () => listeners.forEach(fn => fn(ready));

export async function checkForUpdate({ force = false } = {}) {
  if (ready || typeof window === "undefined") return ready;
  const now = Date.now();
  if (!force && now - lastCheck < MIN_GAP_MS) return ready;
  lastCheck = now;
  if (navigator.onLine === false) return ready;
  try {
    const res = await fetch(`/version.json?t=${now}`, { cache: "no-store" });
    if (!res.ok) return ready;
    const { build } = await res.json();
    if (isNewerBuild(CURRENT_BUILD, build)) {
      ready = true;
      // Let the service worker pick up a newer sw.js too.
      navigator.serviceWorker?.getRegistration?.().then(reg => reg?.update()).catch(() => {});
      tell();
    }
  } catch {
    // Offline or a blip: try again next time.
  }
  return ready;
}

export function applyUpdate() {
  window.location.reload();
}

let started = false;
export function startUpdateChecks() {
  if (started || typeof window === "undefined" || !import.meta.env.PROD) return;
  started = true;
  const onVisible = () => { if (document.visibilityState === "visible") checkForUpdate(); };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("focus", onVisible);
  window.addEventListener("online", () => checkForUpdate({ force: true }));
  setInterval(() => { if (document.visibilityState === "visible") checkForUpdate(); }, EVERY_MS);
  checkForUpdate({ force: true });
}

// true once a newer build is live.
export function useAppUpdate() {
  const [isReady, setReady] = useState(ready);
  useEffect(() => {
    listeners.add(setReady);
    setReady(ready);
    return () => listeners.delete(setReady);
  }, []);
  return isReady;
}
