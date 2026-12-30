// Fixed instants for tests (13-testing-strategy.md, "Time"). Always written in UTC.
export type Clock = { now: () => Date };

export function at(iso: string): Date {
  const date = new Date(iso);
  if (!iso.endsWith("Z") || Number.isNaN(date.getTime())) {
    throw new Error(
      `Write the instant as a UTC ISO string ending in Z: ${iso}`,
    );
  }
  return date;
}

export function fixedClock(iso: string): Clock {
  const time = at(iso).getTime();
  // A new Date each time: a caller that changes its copy can't move the clock.
  return { now: () => new Date(time) };
}

/** Berlin jumps from 02:00 to 03:00: a 23-hour day. */
export const DST_START = at("2027-03-28T01:00:00Z");
/** Berlin falls back from 03:00 to 02:00: a 25-hour day. */
export const DST_END = at("2027-10-31T01:00:00Z");
/** 2026-W53 in Berlin, from Monday 00:00 up to (not including) the next Monday 00:00. */
export const ISO_WEEK_53 = {
  start: at("2026-12-27T23:00:00Z"),
  end: at("2027-01-03T23:00:00Z"),
};
/** Monday 00:00 in Berlin, when 2027-W52 becomes 2028-W01. */
export const YEAR_END = at("2028-01-02T23:00:00Z");
