import { describe, expect, it } from "vitest";
import { turningYear, nudgeWindow, walkForYear, isFinished, intentionsOf, letterFromLastYear, turnedYears, stepKinds, NEW_YEAR_STEPS } from "./newYear";

const row = (session_id, kind, body, updated_at = "2026-12-27T10:00:00Z") =>
  ({ questionnaire: "new_year", session_id, kind, body, updated_at });

describe("turningYear", () => {
  it("is this year in December", () => expect(turningYear(new Date(2026, 11, 27))).toBe(2026));
  it("is last year in January and February", () => {
    expect(turningYear(new Date(2027, 0, 5))).toBe(2026);
    expect(turningYear(new Date(2027, 1, 28))).toBe(2026);
  });
  it("is none the rest of the year", () => expect(turningYear(new Date(2027, 5, 1))).toBe(null));
});

describe("nudgeWindow", () => {
  it("runs from 15 December to 31 January", () => {
    expect(nudgeWindow(new Date(2026, 11, 14))).toBe(false);
    expect(nudgeWindow(new Date(2026, 11, 15))).toBe(true);
    expect(nudgeWindow(new Date(2027, 0, 31))).toBe(true);
    expect(nudgeWindow(new Date(2027, 1, 1))).toBe(false);
  });
});

describe("walks", () => {
  const rows = [
    row("a", "ny_year", "2025", "2025-12-30T00:00:00Z"),
    row("a", "ny_letter", "Dear me", "2025-12-30T00:00:00Z"),
    row("b", "ny_year", "2026"),
    row("b", "ny_chapter", "Coming home"),
    row("b", "ny_intention_1", "rest more"),
    row("b", "ny_intention_3", "sing"),
    { ...row("c", "ns_north_star", "x"), questionnaire: "north_star" }
  ];
  it("finds the walk for a year", () => {
    expect(walkForYear(rows, 2026)).toMatchObject({ sessionId: "b", answers: { ny_chapter: "Coming home" } });
    expect(walkForYear(rows, 2024)).toBe(null);
  });
  it("is finished only once it reached the end", () => {
    expect(isFinished(walkForYear(rows, 2026))).toBe(false);
    expect(isFinished(walkForYear([...rows, row("b", "ny_done", "2026-12-27")], 2026))).toBe(true);
  });
  it("reads intentions in order, skipping blanks", () => expect(intentionsOf(walkForYear(rows, 2026))).toEqual(["rest more", "sing"]));
  it("hands back last year's letter", () => {
    expect(letterFromLastYear(rows, 2026)).toEqual({ text: "Dear me", year: 2025 });
    expect(letterFromLastYear(rows, 2025)).toBe(null);
  });
  it("lists turned years, newest first", () => expect(turnedYears(rows)).toEqual([2026, 2025]));
});

describe("steps", () => {
  it("imagines the perfect year before setting intentions", () => {
    const at = k => NEW_YEAR_STEPS.findIndex(s => s.kind === k);
    expect(at("ny_shadow")).toBeGreaterThan(at("ny_light"));
    expect(at("ny_dream_year")).toBeLessThan(at("ny_intentions"));
    expect(at("ny_joy")).toBeLessThan(at("ny_intentions"));
  });
  it("has a unique key or kind on every screen", () => {
    const keys = NEW_YEAR_STEPS.map(s => s.kind || s.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
  it("saves three kinds on the intentions screen and none on a mirror", () => {
    expect(stepKinds(NEW_YEAR_STEPS.find(s => s.intentions))).toHaveLength(3);
    expect(stepKinds(NEW_YEAR_STEPS.find(s => s.mirror))).toEqual([]);
    expect(stepKinds(NEW_YEAR_STEPS.find(s => s.values))).toEqual(["ny_value_1", "ny_value_2", "ny_value_3", "ny_value_4", "ny_value_5"]);
  });
});
