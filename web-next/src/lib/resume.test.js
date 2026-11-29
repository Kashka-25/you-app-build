import { describe, it, expect } from "vitest";
import { shouldRefresh, RESUME_AFTER_MS } from "./resume";

describe("coming back to YOU", () => {
  const last = 1_000_000;
  it("reloads after a little while away", () => {
    expect(shouldRefresh({ now: last + RESUME_AFTER_MS, last, busy: false })).toBe(true);
  });
  it("doesn't reload straight after the last load", () => {
    expect(shouldRefresh({ now: last + 5000, last, busy: false })).toBe(false);
  });
  it("waits while hidden, offline, or already reloading", () => {
    const now = last + RESUME_AFTER_MS * 10;
    expect(shouldRefresh({ now, last, visible: false, busy: false })).toBe(false);
    expect(shouldRefresh({ now, last, online: false, busy: false })).toBe(false);
    expect(shouldRefresh({ now, last, busy: true })).toBe(false);
  });
});
