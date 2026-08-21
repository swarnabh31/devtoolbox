export interface ShadowLayer {
  id: number;
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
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

export function layerToCss(l: ShadowLayer): string {
  const color = hexToRgba(l.color, Math.round(l.opacity) / 100);
  const inset = l.inset ? "inset " : "";
  return `${inset}${l.offsetX}px ${l.offsetY}px ${l.blur}px ${l.spread}px ${color}`;
}

export function buildBoxShadow(layers: ShadowLayer[]): string {
  return layers.map(layerToCss).join(", ");
}

export function newLayer(id: number): ShadowLayer {
  return { id, offsetX: 4, offsetY: 8, blur: 16, spread: 0, color: "#0f172a", opacity: 35, inset: false };
}

export const DEFAULT_LAYERS: ShadowLayer[] = [newLayer(1)];