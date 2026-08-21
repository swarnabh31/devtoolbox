export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface HexToRgbResult {
  valid: boolean;
  r: number;
  g: number;
  b: number;
  a: number;
  rgb: string;
  rgba: string;
  hsl: string;
  hex: string;
  hex8: string;
  error?: string;
}

export function parseHex(hex: string): Rgba | null {
  const raw = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{4}$|^[0-9a-fA-F]{6}$|^[0-9a-fA-F]{8}$/.test(raw))
    return null;
  let full = raw;
  if (raw.length === 3 || raw.length === 4) {
    full = raw
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (full.length === 6) full = `${full}ff`;
  const num = parseInt(full, 16);
  return {
    r: (num >>> 24) & 0xff,
    g: (num >>> 16) & 0xff,
    b: (num >>> 8) & 0xff,
    a: Math.round(((num & 0xff) / 255) * 1000) / 1000,
  };
}

export function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  switch (max) {
    case rn:
      h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
      break;
    case gn:
      h = ((bn - rn) / d + 2) * 60;
      break;
    default:
      h = ((rn - gn) / d + 4) * 60;
      break;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function toHex2(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${toHex2(r)}${toHex2(g)}${toHex2(b)}`;
}

export function convertHex(hex: string, opacityPct: number): HexToRgbResult {
  const parsed = parseHex(hex);
  if (!parsed) {
    return {
      valid: false,
      r: 0,
      g: 0,
      b: 0,
      a: 1,
      rgb: "",
      rgba: "",
      hsl: "",
      hex: "",
      hex8: "",
      error: "Invalid HEX color — use 3, 4, 6, or 8 digits.",
    };
  }
  const a = Math.max(0, Math.min(100, opacityPct)) / 100;
  const aRounded = Math.round(a * 1000) / 1000;
  const { r, g, b } = parsed;
  const hsl = rgbToHsl(r, g, b);
  const hexBase = rgbToHex(r, g, b);
  const alphaByte = Math.round(a * 255);
  return {
    valid: true,
    r,
    g,
    b,
    a: aRounded,
    rgb: `rgb(${r}, ${g}, ${b})`,
    rgba: `rgba(${r}, ${g}, ${b}, ${aRounded})`,
    hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
    hex: hexBase,
    hex8: `${hexBase}${toHex2(alphaByte)}`,
  };
}