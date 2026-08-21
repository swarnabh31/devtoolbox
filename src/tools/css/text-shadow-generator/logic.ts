export interface TextShadowParams {
  offsetX: number;
  offsetY: number;
  blur: number;
  color: string;
  opacity: number;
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

export function buildTextShadow(p: TextShadowParams): string {
  const color = hexToRgba(p.color, Math.round(p.opacity) / 100);
  return `${p.offsetX}px ${p.offsetY}px ${p.blur}px ${color}`;
}

export const DEFAULT_PARAMS: TextShadowParams = {
  offsetX: 2,
  offsetY: 4,
  blur: 10,
  color: "#0f172a",
  opacity: 45,
};