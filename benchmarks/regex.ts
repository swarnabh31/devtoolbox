import type { Suite } from "./core";
import {
  expect,
  expectEqual,
  expectDeepEqual,
  expectIncludes,
  expectNoThrow,
} from "./helpers";
import {
  COMMON_PATTERNS,
  testPattern,
  type RegexPatternEntry,
} from "../src/tools/regex/common-regex-patterns/logic";
import {
  CHEAT_SECTIONS,
  findMatches,
} from "../src/tools/regex/regex-cheatsheet/logic";
import { explainRegex } from "../src/tools/regex/regex-explainer/logic";
import { testRegex } from "../src/tools/regex/regex-tester/logic";

const byId = (id: string): RegexPatternEntry => {
  const e = COMMON_PATTERNS.find((p) => p.id === id);
  expect(!!e, `pattern ${id} missing`);
  return e as RegexPatternEntry;
};

export const suite: Suite = {
  category: "regex",
  categoryLabel: "Regex",
  tools: [
    {
      id: "common-regex-patterns",
      name: "Common Regex Patterns",
      cases: [
        {
          name: "key patterns present (email, url, ipv4, phone)",
          run: () => {
            const ids = COMMON_PATTERNS.map((p) => p.id);
            for (const id of ["email", "url", "ipv4", "phone"]) {
              expect(ids.includes(id), `missing pattern id ${id}`);
            }
          },
          expect: "email/url/ipv4/phone entries exist",
        },
        {
          name: "every pattern compiles",
          run: () => {
            for (const p of COMMON_PATTERNS) {
              expectNoThrow(
                () => new RegExp(p.pattern, p.flags),
                `pattern ${p.id} should compile: ${p.pattern}`,
              );
            }
          },
          expect: "new RegExp(pattern, flags) never throws",
        },
        {
          name: "each example matches, badExample does not",
          run: () => {
            for (const p of COMMON_PATTERNS) {
              const ok = new RegExp(p.pattern, p.flags).test(p.example);
              expect(ok, `${p.id}: example should match: ${p.example}`);
              const bad = new RegExp(p.pattern, p.flags).test(p.badExample);
              expect(!bad, `${p.id}: badExample should NOT match: ${p.badExample}`);
            }
          },
          expect: "example matches its own pattern; badExample does not",
        },
        {
          name: "testPattern matches a valid full-string email",
          run: () => {
            const r = testPattern(byId("email"), "user@example.com");
            expect(!r.error, `unexpected error: ${r.error}`);
            expectEqual(r.matchCount, 1);
            expectEqual(r.ranges[0].text, "user@example.com");
          },
          expect: "anchored email pattern matches the full string",
        },
        {
          name: "testPattern rejects bad email example",
          run: () => {
            const r = testPattern(byId("email"), "not-an-email");
            expect(!r.error, `unexpected error: ${r.error}`);
            expectEqual(r.matchCount, 0);
            expect(r.ranges.length === 0, "no ranges expected");
          },
          expect: "invalid input yields zero ranges, no error",
        },
      ],
    },
    {
      id: "regex-cheatsheet",
      name: "Regex Cheatsheet",
      cases: [
        {
          name: "anchors covered (^, $, \\b)",
          run: () => {
            const anchors = CHEAT_SECTIONS.find((s) => s.id === "anchors");
            expect(!!anchors, "anchors section missing");
            const patterns = (anchors as (typeof CHEAT_SECTIONS)[number]).items.map(
              (i) => i.pattern,
            );
            for (const token of ["^", "$", "\\b"]) {
              expect(patterns.includes(token), `anchors missing token ${token}`);
            }
          },
          expect: "^, $, \\b documented in anchors",
        },
        {
          name: "shorthand '.' and quantifiers, groups, lookarounds",
          run: () => {
            const allItems = CHEAT_SECTIONS.flatMap((s) => s.items);
            const patterns = allItems.map((i) => i.pattern);
            expect(
              patterns.includes("."),
              "no entry for '.' (any character)",
            );
            for (const token of ["a*", "a+", "a?"]) {
              expect(patterns.includes(token), `missing quantifier ${token}`);
            }
            for (const token of ["(abc)", "(?:abc)"]) {
              expect(patterns.includes(token), `missing group form ${token}`);
            }
            for (const token of ["(?=abc)", "(?!abc)"]) {
              expect(patterns.includes(token), `missing lookahead ${token}`);
            }
          },
          expect: 'dot, *+? quantifiers, groups, lookaheads documented',
        },
        {
          name: "every item has non-empty pattern and description",
          run: () => {
            expect(CHEAT_SECTIONS.length > 0, "no sections");
            for (const s of CHEAT_SECTIONS) {
              expect(s.id.length > 0 && s.title.length > 0, "section meta");
              for (const i of s.items) {
                expect(i.pattern.length > 0, "items need a pattern");
                expect(i.matches.length > 0, "items need a description");
              }
            }
          },
          expect: "cheatsheet entries are complete",
        },
        {
          name: "findMatches basic + no-match + error shape",
          run: () => {
            const hit = findMatches("\\d+", "", "abc123def456");
            expect(!hit.error, `unexpected error: ${hit.error}`);
            expectEqual(hit.matchCount, 2);
            expectDeepEqual(hit.ranges.map((r) => r.text), ["123", "456"]);
            const miss = findMatches("zzz", "", "hello");
            expectEqual(miss.matchCount, 0);
            const bad = findMatches("(", "", "x");
            expect(bad.error !== undefined, "invalid pattern should set error");
            expectEqual(bad.matchCount, 0);
          },
          expect: "match / no-match / invalid shapes from findMatches",
        },
      ],
    },
    {
      id: "regex-explainer",
      name: "Regex Explainer",
      cases: [
        {
          name: "explains email pattern: anchors, groups, classes",
          run: () => {
            const r = explainRegex(
              "^([a-z0-9._-]+)@([a-z0-9.-]+\\.[a-z]{2,})$",
            );
            expect(r.ok === true, `expected ok, error=${r.error}`);
            const tokens = r.tokens.map((t) => t.token);
            expect(tokens.includes("^"), "start anchor token missing");
            expect(tokens.includes("$"), "end anchor token missing");
            expect(
              r.tokens.some((t) => /Capturing group/.test(t.meaning)),
              "capturing group not identified",
            );
            expect(r.summary.length > 0, "summary should be non-empty");
          },
          expect: "flags anchors, capturing groups, non-empty summary",
        },
        {
          name: "explains top-level quantifiers (+, {2,})",
          run: () => {
            const r = explainRegex("^[a-z]+[0-9]{2,}\\d\\w?$");
            expect(r.ok === true, `expected ok, error=${r.error}`);
            const meanings = r.tokens.map((t) => t.meaning);
            expect(
              meanings.some((m) => /one or more/.test(m)),
              "+ (one or more) not identified",
            );
            expect(
              meanings.some((m) => /at least 2/.test(m) || /\{2,\}/.test(m)),
              "{2,} (at least 2) not identified",
            );
            expect(
              meanings.some((m) => /zero or one/i.test(m)),
              "? (optional) not identified",
            );
          },
          expect: "top-level +, {2,}, ? each identified as quantifiers",
        },
        {
          name: "unterminated class reported invalid (no throw)",
          run: () => {
            expectNoThrow(() => explainRegex("[a-z"), "must not throw");
            const r = explainRegex("[a-z");
            expect(r.ok === false, "expected ok:false");
            expect(!!r.error, "expected an error message");
            expectIncludes(r.error, "character class");
          },
          expect: "invalid pattern -> ok:false + error, not an exception",
        },
        {
          name: "unbalanced parenthesis reported invalid (no throw)",
          run: () => {
            const r = explainRegex("(abc");
            expect(r.ok === false, "expected ok:false");
            expectIncludes(r.error, "parenthesis");
          },
          expect: "missing ')' -> ok:false + error",
        },
        {
          name: "simple literal pattern produces tokens and summary",
          run: () => {
            const r = explainRegex("cat|dog");
            expect(r.ok === true);
            expect(
              r.tokens.some((t) =>
                /OR/.test(t.meaning) || t.token === "|",
              ),
              "alternation not identified",
            );
            expect(r.summary.includes("cat"), "summary should mention literals");
          },
          expect: "cat|dog -> alternation token + summary",
        },
      ],
    },
    {
      id: "regex-tester",
      name: "Regex Tester",
      cases: [
        {
          name: "\\w+ finds both word runs",
          run: () => {
            const r = testRegex("\\w+", "", "hello world 123");
            expect(r.isValid === true, `expected valid, error=${r.error}`);
            expectEqual(r.matchCount, 3);
            expectDeepEqual(
              r.matches.map((m) => m.match),
              ["hello", "world", "123"],
            );
          },
          expect: "2 word runs + '123' (\\w includes digits)",
        },
        {
          name: "flag g multiple, i case-insensitive, m multiline",
          run: () => {
            const multi = testRegex("o", "g", "foo boo");
            expectEqual(multi.matchCount, 4);
            const ci = testRegex("HELLO", "i", "hello HELLO Hello");
            expectEqual(ci.matchCount, 3);
            const ciOff = testRegex("HELLO", "", "hello Hello");
            expectEqual(ciOff.matchCount, 0, "without i, no match");
            const ml = testRegex("^42$", "m", "1 2 3\n42\nx 42");
            expectEqual(ml.matchCount, 1);
            const mlOff = testRegex("^42$", "", "1 2 3\n42\nx 42");
            expectEqual(mlOff.matchCount, 0, "without m, no match");
          },
          expect: "g/i/m flags each change match results as expected",
        },
        {
          name: "no match -> empty match list",
          run: () => {
            const r = testRegex("zzz", "g", "hello world 123");
            expect(r.isValid === true);
            expectEqual(r.matchCount, 0);
            expect(r.matches.length === 0, "matches must be empty");
          },
          expect: "valid pattern with 0 matches",
        },
        {
          name: "invalid pattern -> isValid:false with error (no throw)",
          run: () => {
            expectNoThrow(() => testRegex("(?", "g", "abc"), "must not throw");
            const r = testRegex("(?", "g", "abc");
            expect(r.isValid === false, "expected isValid:false");
            expect(!!r.error, "expected error message");
            expectEqual(r.matchCount, 0);
          },
          expect: "bad regex reported via isValid:false, never thrown",
        },
        {
          name: "capture groups surfaced per match",
          run: () => {
            const r = testRegex("\\w+-(\\d+)", "g", "item-1 and item-22");
            expectEqual(r.matchCount, 2);
            expectDeepEqual(r.matches[0].groups, ["1"]);
            expectDeepEqual(r.matches[1].groups, ["22"]);
          },
          expect: "group 1 captured per match",
        },
      ],
    },
  ],
};
