export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export type PaletteScheme =
  | "complementary"
  | "analogous"
  | "triadic"
  | "split-complementary"
  | "monochromatic";

export interface PaletteColor {
  hex: string;
  hsl: HslColor;
  label: string;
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

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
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

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const hp = ((((h % 360) + 360) % 360) / 60) % 6;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0;
  let g = 0;
  let b = 0;
  if (hp < 1) {
    r = c;
    g = x;
  } else if (hp < 2) {
    r = x;
    g = c;
  } else if (hp < 3) {
    g = c;
    b = x;
  } else if (hp < 4) {
    g = x;
    b = c;
  } else if (hp < 5) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  const m = ln - c / 2;
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const to2 = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${to2(r)}${to2(g)}${to2(b)}`.toUpperCase();
}

function clampHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

function clampChannel(value: number): number {
  return Math.max(0, Math.min(100, value));
}

export function generatePalette(
  baseHex: string,
  scheme: PaletteScheme,
  monoCount: number
): PaletteColor[] {
  const base = parseHex(baseHex);
  if (!base) return [];
  const hsl = rgbToHsl(base);
  const tones: { h: number; s: number; l: number; label: string }[] = [];

  const push = (h: number, s: number, l: number, label: string) =>
    tones.push({
      h: clampHue(h),
      s: clampChannel(s),
      l: clampChannel(l),
      label,
    });

  switch (scheme) {
    case "complementary":
      push(hsl.h, hsl.s, hsl.l, "Base");
      push(hsl.h + 180, hsl.s, hsl.l, "Complement");
      break;
    case "analogous":
      push(hsl.h - 30, hsl.s, hsl.l, "Left");
      push(hsl.h, hsl.s, hsl.l, "Base");
      push(hsl.h + 30, hsl.s, hsl.l, "Right");
      push(hsl.h + 60, hsl.s, hsl.l - 10, "Far Right");
      break;
    case "triadic":
      push(hsl.h, hsl.s, hsl.l, "Base");
      push(hsl.h + 120, hsl.s, hsl.l, "Triad 2");
      push(hsl.h + 240, hsl.s, hsl.l, "Triad 3");
      break;
    case "split-complementary":
      push(hsl.h, hsl.s, hsl.l, "Base");
      push(hsl.h + 150, hsl.s, hsl.l, "Split 1");
      push(hsl.h + 210, hsl.s, hsl.l, "Split 2");
      break;
    case "monochromatic": {
      const count = Math.max(2, Math.min(10, monoCount));
      const spread = 55;
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0 : i / (count - 1);
        const l = hsl.l + (t - 0.5) * spread;
        const s = Math.max(0, hsl.s - Math.abs(t - 0.5) * 25);
        push(hsl.h, s, l, `Shade ${i + 1}`);
      }
      break;
    }
  }

  return tones.map((tone) => ({
    hex: rgbToHex(hslToRgb(tone)),
    hsl: { h: tone.h, s: tone.s, l: tone.l },
    label: tone.label,
  }));
}
