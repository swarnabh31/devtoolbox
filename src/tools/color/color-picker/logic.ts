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

export interface CmykColor {
  c: number;
  m: number;
  y: number;
  k: number;
}

export function clampChannel(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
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
    r: clampChannel((r + m) * 255),
    g: clampChannel((g + m) * 255),
    b: clampChannel((b + m) * 255),
  };
}

export function rgbToCmyk({ r, g, b }: RgbColor): CmykColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  const c = (1 - rn - k) / (1 - k);
  const m = (1 - gn - k) / (1 - k);
  const y = (1 - bn - k) / (1 - k);
  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
}

export function cmykToRgb({ c, m, y, k }: CmykColor): RgbColor {
  const cn = c / 100;
  const mn = m / 100;
  const yn = y / 100;
  const kn = k / 100;
  return {
    r: clampChannel(255 * (1 - cn) * (1 - kn)),
    g: clampChannel(255 * (1 - mn) * (1 - kn)),
    b: clampChannel(255 * (1 - yn) * (1 - kn)),
  };
}

function toHex2(n: number): string {
  return clampChannel(n).toString(16).padStart(2, "0").toUpperCase();
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  return `#${toHex2(r)}${toHex2(g)}${toHex2(b)}`;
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

export interface ColorPickerState {
  rgb: RgbColor;
  hsl: HslColor;
  cmyk: CmykColor;
  hex: string;
}

export function colorStateFromRgb(rgb: RgbColor): ColorPickerState {
  const clamped: RgbColor = {
    r: clampChannel(rgb.r),
    g: clampChannel(rgb.g),
    b: clampChannel(rgb.b),
  };
  return {
    rgb: clamped,
    hsl: rgbToHsl(clamped),
    cmyk: rgbToCmyk(clamped),
    hex: rgbToHex(clamped),
  };
}

export function colorStateFromHsl(hsl: HslColor): ColorPickerState {
  const rgb = hslToRgb({
    h: ((Math.round(hsl.h) % 360) + 360) % 360,
    s: Math.max(0, Math.min(100, Math.round(hsl.s))),
    l: Math.max(0, Math.min(100, Math.round(hsl.l))),
  });
  return colorStateFromRgb(rgb);
}

export function colorStateFromHex(hex: string): ColorPickerState | null {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  return colorStateFromRgb(rgb);
}