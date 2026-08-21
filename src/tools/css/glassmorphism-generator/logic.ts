export interface GlassParams {
  blur: number;
  opacity: number;
  borderOpacity: number;
  saturation: number;
  color: string;
  radius: number;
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

export interface GlassCssParts {
  background: string;
  backdropFilter: string;
  webkitBackdropFilter: string;
  border: string;
  borderRadius: number;
}

export function buildGlassCss(p: GlassParams): GlassCssParts {
  const background = hexToRgba(p.color, Math.round(p.opacity) / 100);
  const border = hexToRgba("#ffffff", Math.round(p.borderOpacity) / 100);
  const backdropFilter = `blur(${p.blur}px) saturate(${p.saturation}%)`;
  return {
    background,
    backdropFilter,
    webkitBackdropFilter: backdropFilter,
    border: `1px solid ${border}`,
    borderRadius: p.radius,
  };
}

export function buildGlassCssString(parts: GlassCssParts): string {
  return `background: ${parts.background};
backdrop-filter: ${parts.backdropFilter};
-webkit-backdrop-filter: ${parts.webkitBackdropFilter};
border: ${parts.border};
border-radius: ${parts.borderRadius}px;`;
}

export const DEFAULT_PARAMS: GlassParams = {
  blur: 14,
  opacity: 18,
  borderOpacity: 22,
  saturation: 160,
  color: "#ffffff",
  radius: 20,
};