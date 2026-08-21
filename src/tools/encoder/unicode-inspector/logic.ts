export type UnicodeCategory = "letter" | "digit" | "symbol" | "emoji" | "other";

export interface UnicodeCharInfo {
  char: string;
  codepoint: string;
  decimal: number;
  utf8: string[];
  utf16: string[];
  category: UnicodeCategory;
}

export interface UnicodeInspection {
  chars: UnicodeCharInfo[];
  counts: Record<UnicodeCategory, number>;
}

const emojiRanges: [number, number][] = [
  [0x1f000, 0x1faff],
  [0x2600, 0x27bf],
  [0xfe00, 0xfe0f],
  [0x1f1e6, 0x1f1ff],
  [0x200d, 0x200d],
  [0xe0000, 0xe007f],
];

export function categoryOf(cp: number, ch: string): UnicodeCategory {
  if (emojiRanges.some(([lo, hi]) => cp >= lo && cp <= hi)) return "emoji";
  if (/^\p{L}/u.test(ch)) return "letter";
  if (/^\p{N}/u.test(ch)) return "digit";
  if (/^\p{S}/u.test(ch)) return "symbol";
  return "other";
}

export function inspectUnicode(input: string): UnicodeInspection {
  const chars: UnicodeCharInfo[] = [];
  const counts: Record<UnicodeCategory, number> = { letter: 0, digit: 0, symbol: 0, emoji: 0, other: 0 };
  const encoder = new TextEncoder();

  for (const ch of Array.from(input)) {
    const cp = ch.codePointAt(0) ?? 0;
    const category = categoryOf(cp, ch);
    counts[category]++;

    const utf8 = Array.from(encoder.encode(ch)).map((byte) =>
      byte.toString(16).padStart(2, "0").toUpperCase()
    );
    const utf16: string[] = [];
    for (let i = 0; i < ch.length; i++) {
      utf16.push(ch.charCodeAt(i).toString(16).padStart(4, "0").toUpperCase());
    }

    chars.push({
      char: ch,
      codepoint: "U+" + cp.toString(16).toUpperCase().padStart(4, "0"),
      decimal: cp,
      utf8,
      utf16,
      category,
    });
  }

  return { chars, counts };
}