import { describe, expect, it, vi } from "vitest";
import { describeMilestone, formatClock, getDayTime, getNewYear, localTimeZone } from "./time";

describe("getDayTime", () => {
  it("counts down to local midnight", () => {
    const t = getDayTime(new Date(2026, 4, 10, 0, 14, 40));
    expect([t.hh, t.mm, t.ss]).toEqual(["23", "45", "20"]);
  });
  it("is halfway at noon", () => {
    const t = getDayTime(new Date(2026, 5, 15, 12));
    expect(t.progress).toBeCloseTo(0.5, 5);
    expect(t.hh).toBe("12");
  });
  it("handles the edges of a day", () => {
    expect(getDayTime(new Date(2026, 5, 15, 0, 0, 0)).hh).toBe("24");
    const last = getDayTime(new Date(2026, 11, 31, 23, 59, 59, 400));
    expect([last.hh, last.mm, last.ss]).toEqual(["00", "00", "01"]);
    expect(last.dayOfYear).toBe(365);
    expect(last.yesterday).toBe("Wednesday");
  });
  it("matches the real length of every day of the year, including DST changes", () => {
    for (let d = 1; d <= 365; d++) {
      const start = new Date(2026, 0, d);
      const next = new Date(2026, 0, d + 1);
      expect(getDayTime(start).remainingMs).toBe(next.getTime() - start.getTime());
    }
  });
});

describe("getNewYear", () => {
  it("drops to a pure clock on the last day", () => {
    expect(getNewYear(new Date(2026, 11, 31, 10, 37, 32))).toMatchObject({ arrived: false, days: 0, hh: "13", mm: "22", ss: "28" });
  });
  it("counts whole days before that, rolling over at midnight", () => {
    expect(getNewYear(new Date(2026, 11, 30, 23, 59, 59))).toMatchObject({ days: 1, hh: "00", mm: "00", ss: "01" });
    expect(getNewYear(new Date(2026, 11, 30, 0, 0, 0))).toMatchObject({ days: 2, hh: "00", ss: "00" });
    expect(getNewYear(new Date(2026, 5, 1, 12)).days).toBe(213);
  });
  it("arrives exactly at midnight and stays", () => {
    expect(getNewYear(new Date(2026, 11, 31, 23, 59, 59, 900)).arrived).toBe(false);
    expect(getNewYear(new Date(2027, 0, 1))).toMatchObject({ arrived: true, days: 0, hh: "00", ss: "00" });
    expect(getNewYear(new Date(2027, 4, 1)).arrived).toBe(true);
  });
});

describe("formatClock", () => {
  it("supports 12- and 24-hour clocks", () => {
    const d = new Date(2026, 0, 1, 0, 5, 9);
    expect(formatClock(d, false)).toBe("00:05:09");
    expect(formatClock(d, true)).toMatch(/^12:05:09\sAM$/);
  });
});

describe("describeMilestone", () => {
  const now = new Date(2026, 1, 14, 22);
  it("describes past, present and future dates", () => {
    expect(describeMilestone("2026-02-14", "our day", now)).toBe("Today: our day");
    expect(describeMilestone("2026-02-13", "us", now)).toBe("Day 2 of us");
    expect(describeMilestone("2026-02-15", "", now)).toBe("1 day until the day");
    expect(describeMilestone("nope", "x", now)).toBe("");
  });
});

describe("localTimeZone", () => {
  it("names Phnom Penh where the system says Bangkok, and leaves other zones alone", () => {
    const real = Intl.DateTimeFormat().resolvedOptions();
    const spy = vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions");
    for (const [system, shown] of [["Asia/Bangkok", "Asia/Phnom_Penh"], ["Asia/Phnom_Penh", "Asia/Phnom_Penh"], ["Europe/Paris", "Europe/Paris"]]) {
      spy.mockReturnValue({ ...real, timeZone: system });
      expect(localTimeZone()).toBe(shown);
    }
    spy.mockRestore();
  });
});
