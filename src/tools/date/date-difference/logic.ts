const MS_DAY = 86400000;

export interface DateDifferenceResult {
  valid: boolean;
  error?: string;
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  years: number;
  months: number;
  days: number;
  workdays: number;
  humanBreakdown: string;
}

function invalidResult(error: string): DateDifferenceResult {
  return {
    valid: false,
    error,
    totalDays: 0,
    totalHours: 0,
    totalMinutes: 0,
    totalSeconds: 0,
    years: 0,
    months: 0,
    days: 0,
    workdays: 0,
    humanBreakdown: "",
  };
}

// "T00:00" (no zone) is a local wall-clock time; treat it as UTC so that
// duration math and workday counts are timezone-independent. An
// out-of-range component (e.g. 2023-02-29) is rejected outright because
// JS would otherwise silently overflow it (e.g. to Mar 1).
function parseLocalMidnight(input: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(input.trim());
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    const h = Number(m[4]);
    const mi = Number(m[5]);
    if (h > 23 || mi > 59) return new Date(NaN);
    const date = new Date(Date.UTC(y, mo - 1, d, h, mi));
    if (
      date.getUTCFullYear() === y &&
      date.getUTCMonth() === mo - 1 &&
      date.getUTCDate() === d
    ) {
      return date;
    }
    return new Date(NaN);
  }
  return new Date(input);
}

function utcDayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / MS_DAY
  );
}

function calendarYmd(
  earlier: Date,
  later: Date
): { years: number; months: number; days: number } {
  let years = later.getUTCFullYear() - earlier.getUTCFullYear();
  let months = later.getUTCMonth() - earlier.getUTCMonth();
  let days = later.getUTCDate() - earlier.getUTCDate();

  if (days < 0) {
    months -= 1;
    const daysInPreviousMonth = new Date(
      Date.UTC(later.getUTCFullYear(), later.getUTCMonth(), 0)
    ).getUTCDate();
    days += daysInPreviousMonth;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years: Math.max(0, years), months: Math.max(0, months), days: Math.max(0, days) };
}

export function countWorkdays(start: Date, end: Date): number {
  const startDay = utcDayNumber(start);
  const endDay = utcDayNumber(end);
  let count = 0;
  for (let d = startDay; d <= endDay; d++) {
    const dow = (((d % 7) + 7) % 7 + 4) % 7;
    if (dow !== 0 && dow !== 6) count++;
  }
  return count;
}

export function computeDateDifference(
  startInput: string,
  endInput: string
): DateDifferenceResult {
  const start = parseLocalMidnight(startInput);
  const end = parseLocalMidnight(endInput);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return invalidResult("Enter two valid dates and times.");
  }

  let earlier = start;
  let later = end;
  if (later.getTime() < earlier.getTime()) [earlier, later] = [later, earlier];

  const ms = later.getTime() - earlier.getTime();
  const totalSeconds = Math.floor(ms / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(ms / MS_DAY);

  const ymd = calendarYmd(earlier, later);
  const humanBreakdown = `${ymd.years} year${ymd.years === 1 ? "" : "s"}, ${ymd.months} month${
    ymd.months === 1 ? "" : "s"
  }, ${ymd.days} day${ymd.days === 1 ? "" : "s"}`;

  return {
    valid: true,
    totalDays,
    totalHours,
    totalMinutes,
    totalSeconds,
    years: ymd.years,
    months: ymd.months,
    days: ymd.days,
    workdays: countWorkdays(earlier, later),
    humanBreakdown,
  };
}

export function dateToLocalInputValue(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}
