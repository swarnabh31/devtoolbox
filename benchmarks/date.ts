import type { Suite } from "./core";
import { expect, expectDeepEqual, expectEqual, expectIncludes } from "./helpers";
import { convertTimestamp } from "../src/tools/date/timestamp-converter/logic";
import {
  formatDateValue,
  customFormat,
  dateToLocalInputValue as isoLocalInput,
} from "../src/tools/date/iso-date-formatter/logic";
import {
  computeDateDifference,
  countWorkdays,
} from "../src/tools/date/date-difference/logic";
import {
  getZoneTime,
  getZoneOffsetMs,
  formatOffsetMs,
} from "../src/tools/date/timezone-converter/logic";
import {
  computeCountdown,
  formatClock,
  pad2,
} from "../src/tools/date/countdown-timer/logic";

// Fixed instant: 2024-01-15T12:00:00Z (a Monday)
const T_JAN_15 = Date.UTC(2024, 0, 15, 12, 0, 0);
const T_JAN_15_MS = String(T_JAN_15);
const T_JAN_15_S = String(Math.floor(T_JAN_15 / 1000));

// Fixed instant: 2024-07-15T12:00:00Z (also a Monday)
const T_JUL_15 = Date.UTC(2024, 6, 15, 12, 0, 0);

export const suite: Suite = {
  category: "date",
  categoryLabel: "Date & Time",
  tools: [
    {
      id: "timestamp-converter",
      name: "Timestamp Converter",
      cases: [
        {
          name: "unix seconds -> ms, iso, utc (fixed 2024-01-15T12:00Z)",
          run: () => {
            const r = convertTimestamp(T_JAN_15_S);
            expect(r.valid, `expected valid, got error: ${r.error}`);
            expectEqual(r.seconds, Math.floor(T_JAN_15 / 1000), "seconds mismatch");
            expectEqual(r.milliseconds, T_JAN_15, "milliseconds mismatch");
            expectEqual(r.iso, "2024-01-15T12:00:00.000Z", "iso mismatch");
            expectEqual(r.utc, "Mon, 15 Jan 2024 12:00:00 GMT", "utc mismatch");
          },
          expect: "seconds input <1e12 is scaled to ms and rendered",
        },
        {
          name: "unix ms -> seconds (same instant, no double-scaling)",
          run: () => {
            const r = convertTimestamp(T_JAN_15_MS);
            expect(r.valid, `expected valid, got error: ${r.error}`);
            expectEqual(r.milliseconds, T_JAN_15, "ms input treated as seconds?");
            expectEqual(r.seconds, Math.floor(T_JAN_15 / 1000), "seconds mismatch");
          },
          expect: "13-digit input is treated as ms (>=1e12 threshold)",
        },
        {
          name: "parseable date string -> same seconds, round-trips via iso",
          run: () => {
            const r = convertTimestamp("2024-01-15T12:00:00Z");
            expect(r.valid, `expected valid, got error: ${r.error}`);
            expectEqual(r.seconds, Math.floor(T_JAN_15 / 1000), "seconds mismatch");
            const back = convertTimestamp(r.iso!);
            expectEqual(back.milliseconds, r.milliseconds, "iso round-trip drift");
          },
          expect: "ISO datetime string input parses to the same instant",
        },
        {
          name: "invalid inputs rejected with error",
          run: () => {
            for (const bad of ["hello world", "", "12ab34", "99999999999999999999999"]) {
              const r = convertTimestamp(bad);
              expect(r.valid === false, `expected "${bad}" to be invalid`);
              expect(r.error !== undefined && r.error.length > 0, "expected an error message");
            }
          },
          expect: "unparseable / non-numeric strings -> valid:false + error",
        },
        {
          name: "zero epoch -> 1970-01-01T00:00:00.000Z",
          run: () => {
            const r = convertTimestamp("0");
            expect(r.valid, `expected valid, got error: ${r.error}`);
            expectEqual(r.milliseconds, 0, "expected epoch 0 ms");
            expectEqual(r.iso, "1970-01-01T00:00:00.000Z", "epoch iso mismatch");
          },
          expect: "0 is a valid timestamp (epoch)",
        },
      ],
    },
    {
      id: "iso-date-formatter",
      name: "ISO Date Formatter",
      cases: [
        {
          name: "'iso' format is tz-independent exact ISO string",
          run: () => {
            const d = new Date(T_JAN_15);
            expectEqual(formatDateValue(d, "iso", "en-US"), "2024-01-15T12:00:00.000Z");
          },
          expect: "iso -> toISOString, identical in every local timezone",
        },
        {
          name: "'rfc2822' + 'unix-s' + 'unix-ms' exact values",
          run: () => {
            const d = new Date(T_JAN_15);
            expectEqual(
              formatDateValue(d, "rfc2822", "en-US"),
              "Mon, 15 Jan 2024 12:00:00 GMT",
            );
            expectEqual(formatDateValue(d, "unix-s", "en-US"), T_JAN_15_S);
            expectEqual(formatDateValue(d, "unix-ms", "en-US"), T_JAN_15_MS);
          },
          expect: "rfc2822/unix formats return the fixed instant exactly",
        },
        {
          name: "'date-only' UTC-stable; 'time-only' en-US 12-hour via local-constructed date",
          run: () => {
            const d = new Date(T_JUL_15);
            expectIncludes(formatDateValue(d, "date-only", "en-US"), "July 15, 2024");
            const t = new Date(2024, 5, 15, 10, 30); // local 10:30 AM, TZ-independent
            expectEqual(formatDateValue(t, "time-only", "en-US"), "10:30:00 AM");
          },
          expect: "date-only from UTC instant; time-only 12-hour rendering on a locally-constructed date",
        },
        {
          name: "'long' has weekday + date; 'short' has short month",
          run: () => {
            const d = new Date(T_JAN_15);
            expectIncludes(formatDateValue(d, "long", "en-US"), "Monday, January 15, 2024");
            expectIncludes(formatDateValue(d, "short", "en-US"), "Jan 15, 2024");
          },
          expect: "long = weekday/month/day; short = abbreviated",
        },
        {
          name: "'custom' + local input value are locale-stable (local-constructed date)",
          run: () => {
            const d = new Date(2024, 5, 15, 10, 30); // local Jun 15, 2024 10:30
            expectEqual(customFormat(d), "2024-06-15 10:30");
            expectEqual(isoLocalInput(d), "2024-06-15T10:30");
          },
          expect: "custom YYYY-MM-DD HH:mm and <input datetime-local> value via local getters",
        },
        {
          name: "unknown format id falls back to ISO",
          run: () => {
            const d = new Date(T_JAN_15);
            expectEqual(formatDateValue(d, "no-such-format", "en-US"), "2024-01-15T12:00:00.000Z");
          },
          expect: "default branch returns toISOString",
        },
      ],
    },
    {
      id: "date-difference",
      name: "Date Difference",
      cases: [
        {
          name: "2024-01-01 -> 2024-03-01 = 60 days, 0y 2m 0d",
          run: () => {
            const r = computeDateDifference("2024-01-01T00:00", "2024-03-01T00:00");
            expect(r.valid, `expected valid, got error: ${r.error}`);
            expectEqual(r.totalDays, 60, "expected 60 total days");
            expectEqual(r.totalHours, 1440, "expected 1440 hours");
            expectEqual(r.totalMinutes, 86400, "expected 86400 minutes");
            expectEqual(r.totalSeconds, 5184000, "expected 5184000 seconds");
            expectEqual(r.years, 0, "expected 0 years");
            expectEqual(r.months, 2, "expected 2 months");
            expectEqual(r.days, 0, "expected 0 days");
            expectEqual(r.humanBreakdown, "0 years, 2 months, 0 days");
          },
          expect: "60-day span decomposes to 2 calendar months, local-midnight inputs",
        },
        {
          name: "year rollover: 2023-12-25 -> 2024-02-01 = 38 days, 1m 7d",
          run: () => {
            const r = computeDateDifference("2023-12-25T00:00", "2024-02-01T00:00");
            expect(r.valid, `expected valid, got error: ${r.error}`);
            expectEqual(r.totalDays, 38, "expected 38 total days");
            expectEqual(r.years, 0, `expected years=0, got ${r.years}`);
            expectEqual(r.months, 1, `expected months=1, got ${r.months}`);
            expectEqual(r.days, 7, `expected days=7, got ${r.days}`);
            expectEqual(r.humanBreakdown, "0 years, 1 month, 7 days");
          },
          expect: "calendar borrow across a year boundary",
        },
        {
          name: "leap day 2024-02-29 valid; 2024-02-29 -> 2024-03-01 = 1 day",
          run: () => {
            const r = computeDateDifference("2024-02-29T00:00", "2024-03-01T00:00");
            expect(r.valid, `expected 2024-02-29 to be parseable, got error: ${r.error}`);
            expectEqual(r.totalDays, 1, "expected 1 total day");
            expectEqual(r.days, 1, "expected 1 calendar day");
          },
          expect: "leap day accepted in a leap year",
        },
        {
          name: "2023-02-29 invalid date -> valid:false",
          run: () => {
            const r = computeDateDifference("2023-02-29T00:00", "2023-03-01T00:00");
            expect(r.valid === false, "expected 2023-02-29 to be rejected, but it parsed");
            expect(r.error !== undefined, "expected an error message");
          },
          expect: "impossible date in a non-leap year -> valid:false",
        },
        {
          name: "reversed inputs auto-sort to the same result",
          run: () => {
            const fwd = computeDateDifference("2024-01-01T00:00", "2024-03-01T00:00");
            const rev = computeDateDifference("2024-03-01T00:00", "2024-01-01T00:00");
            expectEqual(rev.totalDays, fwd.totalDays, "reversed totalDays differs");
            expectEqual(rev.humanBreakdown, fwd.humanBreakdown, "reversed breakdown differs");
            expectEqual(
              rev.workdays,
              fwd.workdays,
              "reversed workdays differ",
            );
          },
          expect: "later<earlier is swapped; output identical",
        },
        {
          name: "workdays Mon 2024-01-01 -> Fri 2024-03-01 (inclusive) = 45",
          run: () => {
            const r = computeDateDifference("2024-01-01T00:00", "2024-03-01T00:00");
            expectEqual(r.workdays, 45, `expected 45 inclusive workdays, got ${r.workdays}`);
            expectEqual(countWorkdays(new Date(Date.UTC(2024, 0, 13)), new Date(Date.UTC(2024, 0, 15))), 1, "Sat Jan 13 -> Mon Jan 15 = 1 workday (Mon only)");
          },
          expect: "countWorkdays counts Mon-Fri inclusive of both endpoints",
        },
      ],
    },
    {
      id: "timezone-converter",
      name: "Timezone Converter",
      cases: [
        {
          name: "DST (EDT): 2024-07-15 12:00 UTC -> New York 08:00, GMT-04:00",
          run: () => {
            const z = getZoneTime(new Date(T_JUL_15), "America/New_York");
            expectIncludes(z.time, "Jul 15, 2024");
            expectIncludes(z.time, "8:00:00 AM");
            expectEqual(z.offset, "GMT-04:00", `expected GMT-04:00 (EDT), got ${z.offset}`);
            expectEqual(z.abbr, "EDT", `expected EDT, got ${z.abbr}`);
          },
          expect: "summer date -> DST offset applied",
        },
        {
          name: "DST (EST): 2024-01-15 12:00 UTC -> New York 07:00, GMT-05:00",
          run: () => {
            const z = getZoneTime(new Date(T_JAN_15), "America/New_York");
            expectIncludes(z.time, "Jan 15, 2024");
            expectIncludes(z.time, "7:00:00 AM");
            expectEqual(z.offset, "GMT-05:00", `expected GMT-05:00 (EST), got ${z.offset}`);
            expectEqual(z.abbr, "EST", `expected EST, got ${z.abbr}`);
          },
          expect: "winter date -> standard offset (1h earlier than EDT)",
        },
        {
          name: "no-DST zone: Tokyo identically shifted (+9) on both dates",
          run: () => {
            for (const t of [T_JAN_15, T_JUL_15]) {
              const z = getZoneTime(new Date(t), "Asia/Tokyo");
              expectIncludes(z.time, "9:00:00 PM");
              expectEqual(z.offset, "GMT+09:00", `expected GMT+09:00, got ${z.offset}`);
            }
          },
          expect: "Asia/Tokyo is UTC+9 year-round (no DST)",
        },
        {
          name: "southern-hemisphere DST: Auckland +13 (Jan) vs +12 (Jul), date flips to next day",
          run: () => {
            const jan = getZoneTime(new Date(T_JAN_15), "Pacific/Auckland");
            const jul = getZoneTime(new Date(T_JUL_15), "Pacific/Auckland");
            expectEqual(jan.offset, "GMT+13:00", `expected NZDT GMT+13:00 in Jan, got ${jan.offset}`);
            expectEqual(jul.offset, "GMT+12:00", `expected NZST GMT+12:00 in Jul, got ${jul.offset}`);
            expectIncludes(jan.time, "Jan 16, 2024");
            expectIncludes(jan.time, "1:00:00 AM");
            expectIncludes(jul.time, "Jul 16, 2024");
            expectIncludes(jul.time, "12:00:00 AM");
          },
          expect: "Auckland crosses into the next calendar day; DST flips by one hour",
        },
        {
          name: "UTC + half-hour zone + helper math",
          run: () => {
            const utc = getZoneTime(new Date(T_JUL_15), "UTC");
            expectEqual(utc.offset, "GMT+00:00", `expected GMT+00:00, got ${utc.offset}`);
            const kolkata = getZoneTime(new Date(T_JUL_15), "Asia/Kolkata");
            expectEqual(kolkata.offset, "GMT+05:30", `expected GMT+05:30, got ${kolkata.offset}`);
            expectEqual(getZoneOffsetMs(new Date(T_JUL_15), "Asia/Kolkata"), 19800000, "offset ms mismatch");
            expectEqual(formatOffsetMs(0), "GMT+00:00");
            expectEqual(formatOffsetMs(-5 * 3600000), "GMT-05:00");
          },
          expect: "getZoneOffsetMs/formatOffsetMs exact; half-hour offsets supported",
        },
      ],
    },
    {
      id: "countdown-timer",
      name: "Countdown Timer",
      note: "Live ticking (setInterval/render) is covered by UI only. startedAt=null is by design: the time window is undefined until Start is pressed, so totalMs/elapsedMs read 0 while remainingMs reports true time-to-target.",
      cases: [
        {
          name: "not started (startedAt=null): full remaining 5d 10h 30m 40s",
          run: () => {
            const target = new Date(Date.UTC(2024, 0, 20, 10, 30, 40));
            const now = new Date(Date.UTC(2024, 0, 15, 0, 0, 0));
            const s = computeCountdown(target, now, null);
            expect(s.done === false, "expected not done");
            const expectedMs = 5 * 86400000 + 10 * 3600000 + 30 * 60000 + 40000;
            expectEqual(s.totalMs, 0, "window undefined before Start -> totalMs 0");
            expectEqual(s.remainingMs, expectedMs, "remainingMs mismatch");
            expectEqual(s.elapsedMs, 0, "expected 0 elapsed");
            expectEqual(s.progress, 0, "expected progress 0");
            expectDeepEqual(s.parts, { days: 5, hours: 10, minutes: 30, seconds: 40 });
          },
          expect: "before Start: remaining parts split d/h/m/s exactly, no progress yet",
        },
        {
          name: "halfway: progress 0.5, elapsed == remaining == total/2",
          run: () => {
            const start = new Date(Date.UTC(2024, 0, 15, 0, 0, 0));
            const target = new Date(Date.UTC(2024, 0, 20, 10, 30, 40));
            const total = target.getTime() - start.getTime(); // 469840000
            const now = new Date(start.getTime() + Math.floor(total / 2));
            const s = computeCountdown(target, now, start);
            expectEqual(s.progress, 0.5, `expected progress 0.5, got ${s.progress}`);
            expectEqual(s.elapsedMs, s.totalMs - s.remainingMs, "elapsed + remaining != total");
            expectDeepEqual(s.parts, { days: 2, hours: 17, minutes: 15, seconds: 20 });
          },
          expect: "mid-countdown state is self-consistent",
        },
        {
          name: "target passed: done, parts zeroed, remaining negative, progress 1",
          run: () => {
            const start = new Date(Date.UTC(2024, 0, 15, 0, 0, 0));
            const target = new Date(Date.UTC(2024, 0, 20, 10, 30, 40));
            const now = new Date(Date.UTC(2024, 0, 21, 0, 0, 0));
            const s = computeCountdown(target, now, start);
            expect(s.done === true, "expected done");
            expect(s.remainingMs < 0, "expected negative remainingMs");
            expectDeepEqual(s.parts, { days: 0, hours: 0, minutes: 0, seconds: 0 }, "parts should clamp to zero");
            expectEqual(s.elapsedMs, s.totalMs, "elapsed should clamp to total");
            expectEqual(s.progress, 1, "expected progress 1");
          },
          expect: "after the target the countdown reports completion, not a negative clock",
        },
        {
          name: "startedAt later than target: totalMs clamped to 0, done",
          run: () => {
            const target = new Date(Date.UTC(2024, 0, 20, 0, 0, 0));
            const now = new Date(Date.UTC(2024, 0, 21, 0, 0, 0));
            const started = new Date(Date.UTC(2024, 0, 22, 0, 0, 0));
            const s = computeCountdown(target, now, started);
            expectEqual(s.totalMs, 0, "totalMs should clamp at 0");
            expect(s.done === true, "expected done");
            expectEqual(s.progress, 1, "totalMs=0 + done -> progress 1");
          },
          expect: "degenerate window (start after target) does not go negative",
        },
        {
          name: "formatClock/pad2 render d : hh : mm : ss exactly",
          run: () => {
            expectEqual(pad2(5), "05");
            expectEqual(pad2(42), "42");
            expectEqual(formatClock({ days: 5, hours: 10, minutes: 30, seconds: 40 }), "5 : 10 : 30 : 40");
            expectEqual(formatClock({ days: 0, hours: 0, minutes: 5, seconds: 9 }), "0 : 00 : 05 : 09");
          },
          expect: "clock string zero-pads h/m/s but not days",
        },
      ],
    },
  ],
};
