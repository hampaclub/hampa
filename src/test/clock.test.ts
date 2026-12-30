import { describe, expect, it } from "vitest";
import {
  at,
  DST_END,
  DST_START,
  fixedClock,
  ISO_WEEK_53,
  YEAR_END,
} from "./clock";

function berlin(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

const justBefore = (date: Date) => new Date(date.getTime() - 60_000);

describe("test clock", () => {
  it("runs the tests in UTC", () => {
    expect(new Date(2027, 0, 1).toISOString()).toBe("2027-01-01T00:00:00.000Z");
  });

  it.each(["2027-03-28T09:50:00", "2027-03-28T09:50:00+02:00", "nonsenseZ"])(
    "refuses %s",
    (iso) => {
      expect(() => at(iso)).toThrow(/UTC/);
    },
  );

  it("can't be moved by a caller that changes the date", () => {
    const clock = fixedClock("2027-01-01T00:00:00Z");
    clock.now().setFullYear(1999);
    expect(clock.now().toISOString()).toBe("2027-01-01T00:00:00.000Z");
  });

  it("names the instants where Berlin changes its clocks", () => {
    expect(berlin(justBefore(DST_START))).toContain("01:59");
    expect(berlin(DST_START)).toContain("03:00");
    expect(berlin(justBefore(DST_END))).toContain("02:59");
    expect(berlin(DST_END)).toContain("02:00");
  });

  it("starts weeks on Monday 00:00 in Berlin", () => {
    for (const monday of [ISO_WEEK_53.start, ISO_WEEK_53.end, YEAR_END]) {
      expect(berlin(monday)).toMatch(/^Mon.*00:00$/);
    }
  });
});
