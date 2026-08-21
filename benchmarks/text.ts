import type { Suite } from "./core";
import {
  expect,
  expectEqual,
  expectDeepEqual,
  expectIncludes,
  expectMatches,
} from "./helpers";
import {
  toUppercase,
  toLowercase,
  toTitleCase,
  toCamelCase,
  toPascalCase,
  toKebabCase,
  toSnakeCase,
  toConstantCase,
} from "../src/tools/text/case-converter/logic";
import { parseCsv, formatCsv } from "../src/tools/text/csv-to-text/logic";
import { findReplace } from "../src/tools/text/find-replace/logic";
import { generateLorem } from "../src/tools/text/lorem-ipsum/logic";
import { generateRandomText } from "../src/tools/text/random-text/logic";
import { estimateReadTime } from "../src/tools/text/read-time-estimator/logic";
import { dedupeLines } from "../src/tools/text/remove-duplicate-lines/logic";
import { removeEmptyLines } from "../src/tools/text/remove-empty-lines/logic";
import { reverseLines } from "../src/tools/text/reverse-lines/logic";
import { detectSentences, sentenceStats } from "../src/tools/text/sentence-counter/logic";
import { shuffleLines } from "../src/tools/text/shuffle-lines/logic";
import { slugify } from "../src/tools/text/slug-generator/logic";
import { sortLines } from "../src/tools/text/sort-lines/logic";
import { cleanText } from "../src/tools/text/text-cleaner/logic";
import { compareTexts, levenshtein } from "../src/tools/text/text-compare/logic";
import { diffLines } from "../src/tools/text/text-diff/logic";
import { analyzeText } from "../src/tools/text/text-statistics/logic";
import { trimLines } from "../src/tools/text/trim-lines/logic";
import { calculateTextStats } from "../src/tools/text/word-counter/logic";

export const suite: Suite = {
  category: "text",
  categoryLabel: "Text",
  tools: [
    {
      id: "case-converter",
      name: "Case Converter",
      cases: [
        {
          name: "upper/lower case",
          run: () => {
            expectEqual(toUppercase("Hello World"), "HELLO WORLD");
            expectEqual(toLowercase("HELLO world"), "hello world");
          },
          expect: "exact upper/lower conversion",
        },
        {
          name: "title case mixes lowercase rest",
          run: () => {
            expectEqual(toTitleCase("hello WORLD foo"), "Hello World Foo");
            expectEqual(toTitleCase("foo"), "Foo");
          },
          expect: "capitalizes first letter, lowercases the rest",
        },
        {
          name: "camel & pascal case from spaced/hyphenated input",
          run: () => {
            expectEqual(toCamelCase("foo bar-baz"), "fooBarBaz");
            expectEqual(toCamelCase("Foo Bar"), "fooBar");
            expectEqual(toPascalCase("foo bar-baz"), "FooBarBaz");
          },
          expect: "camelize splits on spaces/hyphens and drops them",
        },
        {
          name: "kebab / snake / constant case",
          run: () => {
            expectEqual(toKebabCase("HelloWorld foo bar"), "hello-world-foo-bar");
            expectEqual(toSnakeCase("HelloWorld foo-bar"), "hello_world_foo_bar");
            expectEqual(toConstantCase("foo bar baz"), "FOO_BAR_BAZ");
          },
          expect: "splits camel humps and joins with separator",
        },
      ],
    },
    {
      id: "csv-to-text",
      name: "CSV to Text",
      cases: [
        {
          name: "bulleted list with header row",
          run: () => {
            const res = formatCsv("name,age\nalice,30\nbob,25", "bulleted", true);
            expectEqual(res.output, "- alice, 30\n- bob, 25");
            expectEqual(res.rows, 2);
            expectEqual(res.columns, 2);
            expect(!res.error, `unexpected error: ${res.error}`);
          },
          expect: "header skipped, rows bulleted with ', ' join",
        },
        {
          name: "tab / semicolon / keyvalue formats",
          run: () => {
            const csv = "name,age\nalice,30";
            expectEqual(formatCsv(csv, "tab", true).output, "alice\t30");
            expectEqual(formatCsv(csv, "semicolon", true).output, "alice; 30");
            expectEqual(
              formatCsv(csv, "keyvalue", true).output,
              "name: alice\nage: 30",
            );
          },
          expect: "each format produces its expected join",
        },
        {
          name: "quoted field containing a comma",
          run: () => {
            const rows = parseCsv('"a,b",c\nd,e');
            expectDeepEqual(rows, [
              ["a,b", "c"],
              ["d", "e"],
            ]);
            expectEqual(formatCsv('"a,b",c', "bulleted", false).output, "- a,b, c");
          },
          expect: "RFC-style quoting preserved",
        },
        {
          name: "empty input yields zero rows",
          run: () => {
            const res = formatCsv("", "bulleted", false);
            expectEqual(res.output, "");
            expectEqual(res.rows, 0);
            expectEqual(res.columns, 0);
          },
          expect: "empty input -> empty result",
        },
      ],
    },
    {
      id: "find-replace",
      name: "Find & Replace",
      cases: [
        {
          name: "plain-text replace, case-sensitive",
          run: () => {
            const res = findReplace("hello world hello", "hello", "hi", {
              useRegex: false,
              caseSensitive: true,
            });
            expectEqual(res.output, "hi world hi");
            expectEqual(res.matchCount, 2);
            expect(!res.error, `unexpected error: ${res.error}`);
          },
          expect: "2 matches replaced, no error",
        },
        {
          name: "case-insensitive replace matches both cases",
          run: () => {
            const res = findReplace("hello HELLO hello", "hello", "Hi", {
              useRegex: false,
              caseSensitive: false,
            });
            expectEqual(res.output, "Hi Hi Hi");
            expectEqual(res.matchCount, 3);
          },
          expect: "gi flags replace all case variants",
        },
        {
          name: "regex mode replaces matches only",
          run: () => {
            const res = findReplace("cat dog cat", "c.t", "kitten", {
              useRegex: true,
              caseSensitive: true,
            });
            expectEqual(res.output, "kitten dog kitten");
            expectEqual(res.matchCount, 2);
          },
          expect: "pattern 'c.t' matches both 'cat' instances",
        },
        {
          name: "plain mode escapes regex metacharacters",
          run: () => {
            const res = findReplace("aXb a.b", "a.b", "X", {
              useRegex: false,
              caseSensitive: true,
            });
            expectEqual(res.output, "aXb X");
            expectEqual(res.matchCount, 1);
          },
          expect: "literal 'a.b' must not match 'aXb'",
        },
        {
          name: "zero matches returns input unchanged",
          run: () => {
            const res = findReplace("abc", "zzz", "x", {
              useRegex: false,
              caseSensitive: true,
            });
            expectEqual(res.output, "abc");
            expectEqual(res.matchCount, 0);
            expect(!res.error, "expected no error for zero matches");
          },
          expect: "matchCount 0, input untouched",
        },
        {
          name: "invalid regex returns error in result",
          run: () => {
            const res = findReplace("abc", "[", "x", {
              useRegex: true,
              caseSensitive: true,
            });
            expectEqual(res.output, "abc");
            expectEqual(res.matchCount, 0);
            expect(!!res.error, "expected error message for invalid regex");
          },
          expect: "{error} surfaced, no throw",
        },
        {
          name: "empty pattern flagged as error",
          run: () => {
            const res = findReplace("abc", "", "x", {
              useRegex: false,
              caseSensitive: true,
            });
            expectEqual(res.output, "abc");
            expectEqual(res.matchCount, 0);
            expect(!!res.error, "expected empty-pattern error");
          },
          expect: "empty find pattern rejected",
        },
      ],
    },
    {
      id: "lorem-ipsum",
      name: "Lorem Ipsum",
      cases: [
        {
          name: "word mode yields exact word count",
          run: () => {
            const out = generateLorem("words", 25, false);
            expect(out.length > 0, "expected non-empty output");
            expectEqual(out.split(" ").length, 25, "expected 25 words");
          },
          expect: "25 space-separated words",
        },
        {
          name: "sentence mode yields N sentences",
          run: () => {
            const out = generateLorem("sentences", 4, false);
            expectEqual((out.match(/\./g) ?? []).length, 4, "expected 4 terminal periods");
          },
          expect: "4 sentences, each ending in a period",
        },
        {
          name: "paragraph mode yields N paragraphs",
          run: () => {
            const out = generateLorem("paragraphs", 3, false);
            expectEqual(out.split("\n\n").length, 3, "expected 3 paragraphs");
          },
          expect: "3 paragraphs joined by blank line",
        },
        {
          name: "opening sentence prepended when requested",
          run: () => {
            const out = generateLorem("words", 30, true);
            expectIncludes(out, "Lorem ipsum dolor sit amet,");
          },
          expect: "classic opening when includeOpening=true",
        },
        {
          name: "count 0 yields empty output",
          run: () => {
            expectEqual(generateLorem("sentences", 0, false), "");
            expectEqual(generateLorem("words", 0, false), "");
          },
          expect: "zero count -> empty string",
        },
      ],
    },
    {
      id: "random-text",
      name: "Random Text",
      cases: [
        {
          name: "hex mode: charset + length respected",
          run: () => {
            expectMatches(generateRandomText({ type: "hex", length: 16, count: 1, customCharset: "" }), /^[0-9a-f]{16}$/);
          },
          expect: "16 lowercase hex chars",
        },
        {
          name: "numeric mode: digits only, count respected",
          run: () => {
            const out = generateRandomText({ type: "numeric", length: 10, count: 3, customCharset: "" });
            const lines = out.split("\n");
            expectEqual(lines.length, 3, "expected 3 lines");
            for (const l of lines) expectMatches(l, /^[0-9]{10}$/);
          },
          expect: "3 lines of 10 digits",
        },
        {
          name: "words mode: line count and words-per-line",
          run: () => {
            const out = generateRandomText({ type: "words", length: 5, count: 2, customCharset: "" });
            const lines = out.split("\n");
            expectEqual(lines.length, 2, "expected 2 lines");
            for (const l of lines) expectEqual(l.split(" ").length, 5, "expected 5 words per line");
          },
          expect: "2 lines x 5 words",
        },
        {
          name: "custom charset honored",
          run: () => {
            expectMatches(
              generateRandomText({ type: "custom", length: 20, count: 1, customCharset: "ab" }),
              /^[ab]{20}$/,
            );
          },
          expect: "only 'a'/'b' from custom 2-char charset",
        },
      ],
    },
    {
      id: "read-time-estimator",
      name: "Read Time Estimator",
      cases: [
        {
          name: "small text at 300 wpm",
          run: () => {
            const r = estimateReadTime("one two three", 300);
            expectEqual(r.words, 3);
            expectEqual(r.characters, 13);
            expectEqual(r.minutes, 0, "3/300 rounds to 0 at 1dp");
            expectEqual(r.seconds, 1);
            expectEqual(r.pages, 0.01);
          },
          expect: "3 words -> 0.1 min, 1s, 0.01 pages @ 300wpm",
        },
        {
          name: "250 words at 250 wpm is 1 minute",
          run: () => {
            const text = Array.from({ length: 250 }, (_, i) => `w${i}`).join(" ");
            const r = estimateReadTime(text, 250);
            expectEqual(r.words, 250);
            expectEqual(r.minutes, 1);
            expectEqual(r.seconds, 60);
            expectEqual(r.pages, 1);
          },
          expect: "1 min / 60s / 1 page",
        },
        {
          name: "empty input and wpm guards",
          run: () => {
            const r = estimateReadTime("", 0);
            expectEqual(r.words, 0);
            expectEqual(r.minutes, 0);
            expectEqual(r.seconds, 0);
            // wpm 0 clamped to 1; non-integer floored
            const r2 = estimateReadTime("a b c d", 200.9);
            expectEqual(r2.minutes, Math.round((4 / 200) * 10) / 10);
          },
          expect: "empty -> zeros; wpm floored, min clamped to 1",
        },
      ],
    },
    {
      id: "remove-duplicate-lines",
      name: "Remove Duplicate Lines",
      cases: [
        {
          name: "case-sensitive dedupe keeps first occurrence",
          run: () => {
            const r = dedupeLines("a\nb\na\nB\na", {
              caseSensitive: true,
              trimWhitespace: false,
              sortResult: false,
              removeEmptyLines: false,
            });
            expectEqual(r.output, "a\nb\nB");
            expectEqual(r.duplicatesRemoved, 2);
            expectEqual(r.totalLines, 5);
          },
          expect: "'a' and 'B' distinct; 2 dups removed",
        },
        {
          name: "case-insensitive dedupe",
          run: () => {
            const r = dedupeLines("A\na\nA", {
              caseSensitive: false,
              trimWhitespace: false,
              sortResult: false,
              removeEmptyLines: false,
            });
            expectDeepEqual(r.output.split("\n"), ["A"]);
            expectEqual(r.duplicatesRemoved, 2);
          },
          expect: "A/a collapsed to single line",
        },
        {
          name: "trim + empty-line removal + sort",
          run: () => {
            const r = dedupeLines("  a  \na\n\nB", {
              caseSensitive: true,
              trimWhitespace: true,
              sortResult: true,
              removeEmptyLines: true,
            });
            expectDeepEqual(r.output.split("\n").sort(), ["B", "a"]);
            expectEqual(r.duplicatesRemoved, 1);
          },
          expect: "whitespace-only and empties removed, sorted, 1 dup",
        },
      ],
    },
    {
      id: "remove-empty-lines",
      name: "Remove Empty Lines",
      cases: [
        {
          name: "strict empty-only removal",
          run: () => {
            const r = removeEmptyLines("a\n \n\nb", false);
            expectEqual(r.output, "a\n \nb");
            expectEqual(r.removed, 1);
          },
          expect: "only truly empty line removed, whitespace kept",
        },
        {
          name: "whitespace-only lines removed",
          run: () => {
            const r = removeEmptyLines("a\n \n\t\nb", true);
            expectEqual(r.output, "a\nb");
            expectEqual(r.removed, 2);
          },
          expect: "blank and whitespace-only lines both removed",
        },
        {
          name: "CRLF input with trailing newline",
          run: () => {
            const r = removeEmptyLines("a\r\n\r\nb\r\n", true);
            expectEqual(r.output, "a\nb");
            expectEqual(r.removed, 2);
          },
          expect: "CRLF normalized, 2 empty lines removed",
        },
      ],
    },
    {
      id: "reverse-lines",
      name: "Reverse Lines",
      cases: [
        {
          name: "reverse line order (LF)",
          run: () => {
            expectEqual(reverseLines("one\ntwo\nthree", "order"), "three\ntwo\none");
          },
          expect: "lines in reverse order",
        },
        {
          name: "reverse words within each line",
          run: () => {
            expectEqual(reverseLines("hello world\nfoo bar", "words"), "world hello\nbar foo");
          },
          expect: "word order flipped per line",
        },
        {
          name: "reverse characters per line",
          run: () => {
            expectEqual(reverseLines("abc", "chars"), "cba");
            expectEqual(reverseLines("ab\ncd", "chars"), "ba\ndc");
          },
          expect: "each line mirrored",
        },
        {
          name: "CRLF input reversed",
          run: () => {
            expectEqual(
              reverseLines("a\r\nb\r\n", "order"),
              "b\na",
              "expected CRLF lines reversed cleanly",
            );
          },
          expect: "CRLF input handled like LF (known issue: logic.ts:4 splits on \\n only)",
        },
      ],
    },
    {
      id: "sentence-counter",
      name: "Sentence Counter",
      cases: [
        {
          name: "basic sentence and word counts",
          run: () => {
            const r = sentenceStats("Hello world. How are you? I am fine!");
            expectEqual(r.sentenceCount, 3);
            expectEqual(r.wordCount, 8);
            expectEqual(r.paragraphCount, 1);
            expectEqual(r.avgSentenceLength, Math.round((8 / 3) * 100) / 100);
            expectDeepEqual(r.sentences, [
              "Hello world.",
              "How are you?",
              "I am fine!",
            ]);
          },
          expect: "3 sentences / 8 words / 1 paragraph",
        },
        {
          name: "abbreviation 'Dr.' does not split",
          run: () => {
            const sents = detectSentences("Dr. Smith went home.");
            expectDeepEqual(sents, ["Dr. Smith went home."]);
            expectEqual(sentenceStats("Dr. Smith is here.").sentenceCount, 1);
          },
          expect: "abbreviation periods ignored",
        },
        {
          name: "two paragraphs detected",
          run: () => {
            const r = sentenceStats("First para. Done.\n\nSecond para here.");
            expectEqual(r.paragraphCount, 2);
            expectEqual(r.sentenceCount, 3);
          },
          expect: "blank-line split into 2 paragraphs",
        },
        {
          name: "empty input yields zeros",
          run: () => {
            const r = sentenceStats("");
            expectEqual(r.sentenceCount, 0);
            expectEqual(r.paragraphCount, 0);
            expectEqual(r.wordCount, 0);
            expectDeepEqual(r.sentences, []);
          },
          expect: "all-zero stats",
        },
      ],
    },
    {
      id: "shuffle-lines",
      name: "Shuffle Lines",
      cases: [
        {
          name: "output is a permutation of input lines",
          run: () => {
            const input = "a\nb\nc\nd\ne\nf";
            const out = shuffleLines(input, 0);
            expectDeepEqual(out.split("\n").sort(), ["a", "b", "c", "d", "e", "f"]);
          },
          expect: "all lines preserved, order randomized",
        },
        {
          name: "keepFirstN keeps head in place",
          run: () => {
            const input = "header\n1\n2\n3\n4";
            const out = shuffleLines(input, 1);
            const lines = out.split("\n");
            expectEqual(lines[0], "header", "first line must stay first");
            expectDeepEqual(lines.slice(1).sort(), ["1", "2", "3", "4"]);
          },
          expect: "head fixed, tail shuffled as permutation",
        },
        {
          name: "CRLF input handled",
          run: () => {
            const input = "x\r\ny\r\nz";
            const out = shuffleLines(input, 0);
            expectDeepEqual(out.split("\n").sort(), ["x", "y", "z"]);
          },
          expect: "CRLF lines still permuted",
        },
      ],
    },
    {
      id: "slug-generator",
      name: "Slug Generator",
      cases: [
        {
          name: "hyphen slug with punctuation stripped",
          run: () => {
            expectEqual(
              slugify("Hello World, Friends!", {
                separator: "hyphen",
                lowercase: true,
                transliterate: false,
                keepNumbers: true,
              }),
              "hello-world-friends",
            );
          },
          expect: "'hello-world-friends'",
        },
        {
          name: "underscore and no-separator modes",
          run: () => {
            expectEqual(
              slugify("My Post Title", {
                separator: "underscore",
                lowercase: true,
                transliterate: false,
                keepNumbers: false,
              }),
              "my_post_title",
            );
            expectEqual(
              slugify("My Post Title", {
                separator: "none",
                lowercase: true,
                transliterate: false,
                keepNumbers: false,
              }),
              "myposttitle",
            );
          },
          expect: "separators respected",
        },
        {
          name: "transliteration of accented chars",
          run: () => {
            expectEqual(
              slugify("Crème Brûlée à la Mode", {
                separator: "hyphen",
                lowercase: true,
                transliterate: true,
                keepNumbers: true,
              }),
              "creme-brulee-a-la-mode",
            );
          },
          expect: "diacritics stripped before slugging",
        },
        {
          name: "keepNumbers toggle",
          run: () => {
            const base = { separator: "hyphen" as const, lowercase: true, transliterate: false };
            expectEqual(slugify("Section 42 B", { ...base, keepNumbers: true }), "section-42-b");
            expectEqual(slugify("Section 42 B", { ...base, keepNumbers: false }), "section-b");
          },
          expect: "digits kept or removed per option",
        },
      ],
    },
    {
      id: "sort-lines",
      name: "Sort Lines",
      cases: [
        {
          name: "alphabetical case-insensitive asc/desc",
          run: () => {
            const base = { caseInsensitive: true, removeDuplicates: false };
            expectDeepEqual(
              sortLines("banana\nApple\ncherry", { ...base, mode: "alphabetical", direction: "asc" }),
              ["Apple", "banana", "cherry"],
            );
            expectDeepEqual(
              sortLines("banana\nApple\ncherry", { ...base, mode: "alphabetical", direction: "desc" }),
              ["cherry", "banana", "Apple"],
            );
          },
          expect: "a<c ordering both directions",
        },
        {
          name: "numeric mode sorts by value",
          run: () => {
            expectDeepEqual(
              sortLines("10\n2\n1", {
                mode: "numeric",
                direction: "asc",
                caseInsensitive: true,
                removeDuplicates: false,
              }),
              ["1", "2", "10"],
            );
          },
          expect: "1 < 2 < 10 numerically (not lexically)",
        },
        {
          name: "natural order for itemN",
          run: () => {
            expectDeepEqual(
              sortLines("item10\nitem2\nitem1", {
                mode: "natural",
                direction: "asc",
                caseInsensitive: true,
                removeDuplicates: false,
              }),
              ["item1", "item2", "item10"],
            );
          },
          expect: "numeric-aware ordering",
        },
        {
          name: "length mode + reverse + dedupe",
          run: () => {
            expectDeepEqual(
              sortLines("bb\naaaa\nc", {
                mode: "length",
                direction: "asc",
                caseInsensitive: true,
                removeDuplicates: false,
              }),
              ["c", "bb", "aaaa"],
            );
            expectDeepEqual(
              sortLines("one\ntwo\nthree", {
                mode: "reverse",
                direction: "asc",
                caseInsensitive: true,
                removeDuplicates: false,
              }),
              ["three", "two", "one"],
            );
            expectDeepEqual(
              sortLines("B\na\nb\nA", {
                mode: "alphabetical",
                direction: "asc",
                caseInsensitive: true,
                removeDuplicates: true,
              }),
              ["a", "B"],
            );
          },
          expect: "length, reverse; case-insensitive dedupe keeps first-encountered forms",
        },
        {
          name: "random mode is a permutation",
          run: () => {
            const input = "k\nj\ni\nh\ng\nf";
            expectDeepEqual(
              sortLines(input, {
                mode: "random",
                direction: "asc",
                caseInsensitive: true,
                removeDuplicates: false,
              }).sort(),
              ["f", "g", "h", "i", "j", "k"],
            );
          },
          expect: "random sort preserves all lines",
        },
      ],
    },
    {
      id: "text-cleaner",
      name: "Text Cleaner",
      cases: [
        {
          name: "whitespace collapse with counting",
          run: () => {
            const input = "a    b\tc\n\n\n\n\nd";
            const r = cleanText(input, {
              htmlTags: false,
              controlChars: false,
              collapseWhitespace: true,
              emojiSymbols: false,
            });
            expectEqual(r.output, "a b c\n\nd");
            expectEqual(r.removedCount, input.length - r.output.length);
          },
          expect: "runs collapsed, 3+ newlines -> 2",
        },
        {
          name: "HTML tags and control chars removed",
          run: () => {
            const r = cleanText("ab\u0001\u0002cd<b>e", {
              htmlTags: true,
              controlChars: true,
              collapseWhitespace: false,
              emojiSymbols: false,
            });
            expectEqual(r.output, "abcde");
            expectEqual(r.removedCount, 5);
          },
          expect: "tags (3) + control chars (2) removed",
        },
        {
          name: "emoji/symbols stripped",
          run: () => {
            const r = cleanText("ab\u{1F600}cd\u2764ef", {
              htmlTags: false,
              controlChars: false,
              collapseWhitespace: false,
              emojiSymbols: true,
            });
            expectEqual(r.output, "abcdef");
            expect(r.removedCount > 0, "expected removals counted");
          },
          expect: "emoji + dingbat removed",
        },
        {
          name: "no-op options return input unchanged",
          run: () => {
            const input = "keep    me\tas-is";
            const r = cleanText(input, {
              htmlTags: false,
              controlChars: false,
              collapseWhitespace: false,
              emojiSymbols: false,
            });
            expectEqual(r.output, input);
            expectEqual(r.removedCount, 0);
          },
          expect: "all options off -> identity",
        },
      ],
    },
    {
      id: "text-compare",
      name: "Text Compare",
      cases: [
        {
          name: "word-level overlap and Jaccard",
          run: () => {
            const r = compareTexts("the cat sat", "the cat ate");
            expectEqual(r.wordsA, 3);
            expectEqual(r.wordsB, 3);
            expectEqual(r.uniqueWordsA, 3);
            expectEqual(r.commonWords, 2);
            expectEqual(r.jaccard, 50);
            expectDeepEqual(r.onlyInA, ["sat"]);
            expectDeepEqual(r.onlyInB, ["ate"]);
          },
          expect: "2 common / union 4 -> 50% Jaccard",
        },
        {
          name: "identical strings -> 100% similarity",
          run: () => {
            const r = compareTexts("same text", "same text");
            expectEqual(r.jaccard, 100);
            expectEqual(r.levenshtein, 0);
            expectEqual(r.charSimilarity, 100);
            expectDeepEqual(r.onlyInA, []);
            expectDeepEqual(r.onlyInB, []);
          },
          expect: "perfect similarity, no exclusive words",
        },
        {
          name: "Levenshtein known values",
          run: () => {
            expectEqual(levenshtein("kitten", "sitting"), 3);
            expectEqual(levenshtein("", "abc"), 3);
            const r = compareTexts("the cat sat", "the cat ate");
            expectEqual(r.levenshtein, 2);
            expectEqual(r.charSimilarity, 81.82);
          },
          expect: "kitten->sitting=3; 2 edits on 11 chars -> 81.82%",
        },
      ],
    },
    {
      id: "text-diff",
      name: "Text Diff",
      cases: [
        {
          name: "one line changed -> 1 added, 1 removed",
          run: () => {
            const r = diffLines("a\nb\nc", "a\nx\nc");
            expectEqual(r.added, 1);
            expectEqual(r.removed, 1);
            expectEqual(r.unchanged, 2);
            expect(r.lines.some((l) => l.type === "removed" && l.line === "b"));
            expect(r.lines.some((l) => l.type === "added" && l.line === "x"));
          },
          expect: "b removed, x added, a/c unchanged",
        },
        {
          name: "identical inputs -> no diffs",
          run: () => {
            const r = diffLines("x\ny\nz", "x\ny\nz");
            expectEqual(r.added, 0);
            expectEqual(r.removed, 0);
            expectEqual(r.unchanged, 3);
          },
          expect: "pure 'same' lines",
        },
        {
          name: "pure insertion and pure deletion",
          run: () => {
            const ins = diffLines("a\nc", "a\nb\nc");
            expectEqual(ins.added, 1);
            expectEqual(ins.removed, 0);
            const del = diffLines("a\nb\nc", "a\nc");
            expectEqual(del.added, 0);
            expectEqual(del.removed, 1);
          },
          expect: "LCS-based add/remove accounting",
        },
      ],
    },
    {
      id: "text-statistics",
      name: "Text Statistics",
      cases: [
        {
          name: "word inventory for known text",
          run: () => {
            const r = analyzeText("one two three four five");
            expectEqual(r.totalWords, 5);
            expectEqual(r.uniqueWords, 5);
            expectEqual(r.totalCharacters, 23);
            expectEqual(r.avgWordLength, 3.8);
            expectEqual(r.longestWord, "three");
            expectEqual(r.shortestWord, "one");
            expectEqual(r.sentenceCount, 1);
            expectEqual(r.topWords[0].count, 1);
          },
          expect: "exact counts for 5-word input",
        },
        {
          name: "top words ranked by frequency",
          run: () => {
            const r = analyzeText("foo foo bar bar baz");
            expectDeepEqual(
              r.topWords.map((t) => [t.word, t.count]),
              [
                ["bar", 2],
                ["foo", 2],
                ["baz", 1],
              ],
            );
            expectEqual(r.uniqueWords, 3);
          },
          expect: "ties ordered alphabetically",
        },
        {
          name: "Flesch score stays a finite number for empty input",
          run: () => {
            const r = analyzeText("");
            expect(Number.isFinite(r.flesch), `expected finite flesch, got ${String(r.flesch)}`);
          },
          expect: "empty input must not produce NaN flesch (0/0 at logic.ts:84)",
        },
        {
          name: "flesch band mapping for simple text",
          run: () => {
            const r = analyzeText("I see a cat. The cat runs. It is fast.");
            expectEqual(r.sentenceCount, 3);
            expect(r.flesch >= 0 && r.flesch <= 100, "flesch within 0-100");
            expect(r.readingGrade.length > 0, "grade label present");
          },
          expect: "3 sentences, valid band",
        },
      ],
    },
    {
      id: "trim-lines",
      name: "Trim Lines",
      cases: [
        {
          name: "trim leading/trailing per line",
          run: () => {
            const r = trimLines("  a  b  \n  c\n  ", {
              trimLeading: true,
              trimTrailing: true,
              collapseInner: false,
              removeEmpty: false,
            });
            expectEqual(r.output, "a  b\nc\n");
            expectEqual(r.changedLines, 3);
          },
          expect: "inner runs preserved, 3 lines changed",
        },
        {
          name: "collapse inner whitespace",
          run: () => {
            const r = trimLines("a\t\t  b   c", {
              trimLeading: false,
              trimTrailing: false,
              collapseInner: true,
              removeEmpty: false,
            });
            expectEqual(r.output, "a b c");
            expectEqual(r.changedLines, 1);
          },
          expect: "all internal runs -> single space",
        },
        {
          name: "removeEmpty drops collapsed lines",
          run: () => {
            const r = trimLines("a\n\nb\n   \nc", {
              trimLeading: true,
              trimTrailing: true,
              collapseInner: false,
              removeEmpty: true,
            });
            expectEqual(r.output, "a\nb\nc");
          },
          expect: "empty and whitespace-only lines gone",
        },
        {
          name: "no-op when nothing to trim",
          run: () => {
            const r = trimLines("a\nb", {
              trimLeading: true,
              trimTrailing: true,
              collapseInner: false,
              removeEmpty: false,
            });
            expectEqual(r.output, "a\nb");
            expectEqual(r.changedLines, 0);
          },
          expect: "changedLines 0",
        },
      ],
    },
    {
      id: "word-counter",
      name: "Word Counter",
      cases: [
        {
          name: "full stat set for known text",
          run: () => {
            const r = calculateTextStats("Hello world. Foo bar!");
            expectEqual(r.words, 4);
            expectEqual(r.characters, 21);
            expectEqual(r.charactersNoSpaces, 18);
            expectEqual(r.sentences, 2);
            expectEqual(r.paragraphs, 1);
            expectEqual(r.readingTimeMinutes, 1);
            expectEqual(r.speakingTimeMinutes, 1);
          },
          expect: "4 words, 21 chars, 2 sentences",
        },
        {
          name: "paragraphs and reading times scale",
          run: () => {
            const r = calculateTextStats("one two three four five six seven eight\n\nnine ten eleven");
            expectEqual(r.paragraphs, 2);
            expectEqual(r.words, 11);
            expectEqual(r.readingTimeMinutes, 1); // ceil(11/200)
            expectEqual(r.speakingTimeMinutes, 1); // ceil(11/130)
          },
          expect: "2 paragraphs, ceil-based times",
        },
        {
          name: "empty input yields all zeros",
          run: () => {
            const r = calculateTextStats("");
            expectEqual(r.words, 0);
            expectEqual(r.characters, 0);
            expectEqual(r.sentences, 0);
            expectEqual(r.paragraphs, 0);
          },
          expect: "empty -> zeros",
        },
      ],
    },
  ],
};
