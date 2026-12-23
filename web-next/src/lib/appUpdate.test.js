import { describe, expect, it } from "vitest";
import { isNewerBuild } from "./appUpdate";

describe("isNewerBuild", () => {
  it("is true when the live build differs", () => {
    expect(isNewerBuild("abc", "def")).toBe(true);
  });
  it("is false for the same build", () => {
    expect(isNewerBuild("abc", "abc")).toBe(false);
  });
  it("ignores a missing or empty answer", () => {
    expect(isNewerBuild("abc", undefined)).toBe(false);
    expect(isNewerBuild("abc", "")).toBe(false);
    expect(isNewerBuild("abc", 42)).toBe(false);
  });
});
