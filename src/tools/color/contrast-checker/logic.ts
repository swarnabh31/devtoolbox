export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function parseHex(hex: string): RgbColor | null {
  const raw = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(raw)) return null;
  let full = raw;
  if (raw.length === 3) {
    full = raw
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 0xff, g: (num >> 8) & 0xff, b: num & 0xff };
}

function channelLuminance(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance({ r, g, b }: RgbColor): number {
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

export function contrastRatio(fg: RgbColor, bg: RgbColor): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface WcagEvaluation {
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
  rating: string;
}

export function evaluateWcag(fgHex: string, bgHex: string): WcagEvaluation | null {
  const fg = parseHex(fgHex);
  const bg = parseHex(bgHex);
  if (!fg || !bg) return null;
  const ratio = contrastRatio(fg, bg);
  const aaNormal = ratio >= 4.5;
  const aaLarge = ratio >= 3;
  const aaaNormal = ratio >= 7;
  const aaaLarge = ratio >= 4.5;
  let rating = "Fail (does not meet AA)";
  if (aaaNormal) rating = "AAA (best)";
  else if (aaaLarge) rating = "AAA large text";
  else if (aaNormal) rating = "AA normal text";
  else if (aaLarge) rating = "AA large text";
  return { ratio, aaNormal, aaLarge, aaaNormal, aaaLarge, rating };
}

export interface BadgeSpec {
  key: string;
  label: string;
  threshold: number;
}

export const WCAG_BADGES: BadgeSpec[] = [
  { key: "aaNormal", label: "AA — Normal text (≥ 4.5)", threshold: 4.5 },
  { key: "aaLarge", label: "AA — Large text (≥ 3)", threshold: 3 },
  { key: "aaaNormal", label: "AAA — Normal text (≥ 7)", threshold: 7 },
  { key: "aaaLarge", label: "AAA — Large text (≥ 4.5)", threshold: 4.5 },
];