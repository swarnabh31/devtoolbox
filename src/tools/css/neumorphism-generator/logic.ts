export interface NeumorphParams {
  distance: number;
  blur: number;
  intensity: number;
  lightMode: boolean;
  rounded: boolean;
}

export function hexToRgba(hex: string, alpha: number): string {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const num = parseInt(h, 16);
  if (Number.isNaN(num)) return `rgba(0, 0, 0, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function buildNeumorphShadow(p: NeumorphParams): string {
  const d = Math.max(1, p.distance);
  const i = p.intensity / 100;
  const lightColor = hexToRgba("#ffffff", p.lightMode ? i * 0.9 : i * 0.35);
  const darkColor = hexToRgba(p.lightMode ? "#a3b1c6" : "#000000", i * 0.9);
  return `${d}px ${d}px ${p.blur}px 0px ${lightColor}, -${d}px -${d}px ${p.blur}px 0px ${darkColor}`;
}

export function neumorphBackground(lightMode: boolean): string {
  return lightMode ? "#e0e5ec" : "#2a2a30";
}

export const DEFAULT_PARAMS: NeumorphParams = {
  distance: 8,
  blur: 16,
  intensity: 60,
  lightMode: true,
  rounded: true,
};