import { describe, expect, it } from "vitest";
import { longDate, money, ratingLabel, ratingTone, runtime, year } from "../format";
import { matchesGenres, primaryGenre } from "../genres";

describe("format", () => {
  it("formats runtimes", () => {
    expect(runtime(138)).toBe("2h 18m");
    expect(runtime(45)).toBe("45m");
    expect(runtime(120)).toBe("2h");
    expect(runtime(null)).toBeNull();
  });

  it("formats money, including totals above $2.1B (the old int overflow)", () => {
    expect(money(38_000_000)).toBe("$38,000,000");
    expect(money(2_923_706_026)).toBe("$2,923,706,026");
    expect(money(0)).toBeNull();
  });

  it("formats dates the same everywhere", () => {
    expect(longDate("2026-03-14")).toBe("14 Mar 2026");
    expect(longDate("")).toBeNull();
    expect(year("2026-03-14")).toBe("2026");
    expect(year(null)).toBeNull();
  });

  it("colours ratings, including low and unrated titles", () => {
    expect(ratingTone(8.4, 100)).toBe("high");
    expect(ratingTone(6.4, 100)).toBe("mid");
    expect(ratingTone(4.6, 100)).toBe("low");
    expect(ratingTone(0, 0)).toBe("none");
    expect(ratingLabel(0, 0)).toBe("NR");
    expect(ratingLabel(7.25, 10)).toBe("7.3");
  });
});

describe("genres", () => {
  it("matches any selected chip, and TV genre ids too", () => {
    expect(matchesGenres([18], [])).toBe(true);
    expect(matchesGenres([18], ["drama", "thriller"])).toBe(true);
    expect(matchesGenres([27], ["drama"])).toBe(false);
    expect(matchesGenres([10759], ["action"])).toBe(true);
  });

  it("names the first known genre", () => {
    expect(primaryGenre([99999, 18])).toBe("Drama");
    expect(primaryGenre([])).toBeUndefined();
  });
});
