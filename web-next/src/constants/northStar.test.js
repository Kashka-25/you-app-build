import { describe, expect, it } from "vitest";
import { latestStars, unfinishedWalk } from "./northStar";

const row = (session_id, kind, body, updated_at = "2026-12-23T10:00:00Z") =>
  ({ questionnaire: "north_star", session_id, kind, body, updated_at });

describe("latestStars", () => {
  it("is null before a North Star is named", () => {
    expect(latestStars([row("a", "ns_north", "music")])).toBe(null);
  });
  it("reads the newest named walk", () => {
    const rows = [
      row("a", "ns_north_star", "old", "2026-12-01T00:00:00Z"),
      row("b", "ns_north_star", "making music", "2026-12-23T00:00:00Z"),
      row("b", "ns_south_star", "say yes too fast"),
      row("b", "ns_bearing", "play every morning")
    ];
    expect(latestStars(rows)).toMatchObject({ sessionId: "b", north: "making music", south: "say yes too fast", bearing: "play every morning" });
  });
  it("ignores other questionnaires", () => {
    expect(latestStars([{ ...row("a", "ns_north_star", "x"), questionnaire: "light_shadow" }])).toBe(null);
  });
});

describe("unfinishedWalk", () => {
  it("finds a walk with no North Star yet", () => {
    expect(unfinishedWalk([row("a", "ns_north_star", "x"), row("b", "ns_north", "y")])).toBe("b");
  });
  it("is null when every walk is named", () => {
    expect(unfinishedWalk([row("a", "ns_north_star", "x")])).toBe(null);
  });
});
