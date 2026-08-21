export interface CheatItem {
  pattern: string;
  matches: string;
}

export interface CheatSection {
  id: string;
  title: string;
  blurb: string;
  items: CheatItem[];
}

export const CHEAT_SECTIONS: CheatSection[] = [
  {
    id: "anchors",
    title: "Anchors",
    blurb: "Pin a match to a specific position in the string.",
    items: [
      { pattern: "^", matches: "Start of string (or line with the m flag)" },
      { pattern: "$", matches: "End of string (or line with the m flag)" },
      { pattern: "\\b", matches: "Word boundary — between a word char and a non-word char" },
      { pattern: "\\B", matches: "Non-word boundary" },
    ],
  },
  {
    id: "classes",
    title: "Character Classes",
    blurb: "Match exactly one character drawn from a set.",
    items: [
      { pattern: "[abc]", matches: "a, b, or c" },
      { pattern: "[^abc]", matches: "Any character except a, b, or c" },
      { pattern: "[a-z]", matches: "Any lowercase letter" },
      { pattern: "[A-Z]", matches: "Any uppercase letter" },
      { pattern: "[0-9]", matches: "Any digit" },
      { pattern: "[a-zA-Z0-9_]", matches: "Any word character" },
    ],
  },
  {
    id: "shorthand",
    title: "Shorthand Classes",
    blurb: "Common classes compressed into a single escape.",
    items: [
      { pattern: "\\d", matches: "Any digit (0-9)" },
      { pattern: "\\D", matches: "Any non-digit" },
      { pattern: "\\w", matches: "Word character (letters, digits, underscore)" },
      { pattern: "\\W", matches: "Non-word character" },
      { pattern: "\\s", matches: "Whitespace (space, tab, newline)" },
      { pattern: "\\S", matches: "Non-whitespace" },
      { pattern: ".", matches: "Any character except newline" },
    ],
  },
  {
    id: "quantifiers",
    title: "Quantifiers",
    blurb: "How many times the preceding element must appear.",
    items: [
      { pattern: "a*", matches: "Zero or more of 'a'" },
      { pattern: "a+", matches: "One or more of 'a'" },
      { pattern: "a?", matches: "Zero or one of 'a' (optional)" },
      { pattern: "a{3}", matches: "Exactly 3 of 'a'" },
      { pattern: "a{3,}", matches: "3 or more of 'a'" },
      { pattern: "a{2,4}", matches: "Between 2 and 4 of 'a'" },
      { pattern: "a*?", matches: "Lazy — match as few as possible" },
    ],
  },
  {
    id: "groups",
    title: "Groups & Backreferences",
    blurb: "Capture, group, and reuse parts of a match.",
    items: [
      { pattern: "(abc)", matches: "Capturing group 'abc'" },
      { pattern: "(?:abc)", matches: "Non-capturing group" },
      { pattern: "(?<name>abc)", matches: "Named capturing group" },
      { pattern: "\\1", matches: "Backreference to group 1" },
      { pattern: "\\k<name>", matches: "Backreference to a named group" },
      { pattern: "a|b", matches: "Alternation — 'a' or 'b'" },
    ],
  },
  {
    id: "lookarounds",
    title: "Lookarounds",
    blurb: "Assert context before or after a match without consuming it.",
    items: [
      { pattern: "(?=abc)", matches: "Positive lookahead — followed by 'abc'" },
      { pattern: "(?!abc)", matches: "Negative lookahead — NOT followed by 'abc'" },
      { pattern: "(?<=abc)", matches: "Positive lookbehind — preceded by 'abc'" },
      { pattern: "(?<!abc)", matches: "Negative lookbehind — NOT preceded by 'abc'" },
    ],
  },
  {
    id: "flags",
    title: "Flags",
    blurb: "Mode modifiers appended after the closing slash.",
    items: [
      { pattern: "g", matches: "Global — find all matches instead of stopping at the first" },
      { pattern: "i", matches: "Case-insensitive matching" },
      { pattern: "m", matches: "Multiline — ^ and $ match line boundaries" },
      { pattern: "s", matches: "Dotall — '.' also matches newlines" },
      { pattern: "u", matches: "Unicode — enables \\u{...} and property escapes" },
      { pattern: "y", matches: "Sticky — match only at the exact position" },
    ],
  },
  {
    id: "tips",
    title: "Common Tips",
    blurb: "Practical patterns worth memorizing.",
    items: [
      { pattern: "\\d{3}-\\d{4}", matches: "Phone-like groups: '555-1234'" },
      { pattern: "[\\s\\S]", matches: "Any character including newlines" },
      { pattern: "^(?=.*[A-Z])(?=.*\\d)", matches: "Require an uppercase letter AND a digit" },
      { pattern: "\\b\\w+\\b", matches: "Match whole words only" },
      { pattern: "^\\s+|\\s+$", matches: "Leading or trailing whitespace" },
      { pattern: "(.*)", matches: "Greedy — captures as much as possible" },
      { pattern: "(.*?)", matches: "Lazy — captures as little as possible" },
    ],
  },
];

export interface HighlightRange {
  start: number;
  end: number;
  text: string;
}

export interface MatchFindResult {
  ranges: HighlightRange[];
  matchCount: number;
  error?: string;
}

export function findMatches(
  pattern: string,
  flags: string,
  text: string
): MatchFindResult {
  try {
    const safeFlags = flags.includes("g") ? flags : flags + "g";
    const regex = new RegExp(pattern, safeFlags);
    const ranges: HighlightRange[] = [];
    let m: RegExpExecArray | null;
    let limit = 0;
    while ((m = regex.exec(text)) !== null && limit < 1000) {
      limit++;
      if (m[0].length === 0) {
        regex.lastIndex++;
        continue;
      }
      ranges.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
      if (!regex.global) break;
    }
    return { ranges, matchCount: ranges.length };
  } catch (err) {
    return {
      ranges: [],
      matchCount: 0,
      error: err instanceof Error ? err.message : "Invalid regular expression",
    };
  }
}