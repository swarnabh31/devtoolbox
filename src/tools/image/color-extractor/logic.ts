export interface PaletteSwatch {
  hex: string;
  count: number;
  percent: number;
}

export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode this image file."));
    };
    img.src = url;
  });
}

function toHex2(n: number): string {
  return Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
}

export async function extractPalette(
  file: File,
  paletteSize: number
): Promise<PaletteSwatch[]> {
  const img = await loadImage(file);
  const maxDim = 80;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas is not supported in this browser.");
  ctx.drawImage(img, 0, 0, w, h);
  return buildPaletteFromPixels(ctx.getImageData(0, 0, w, h).data, paletteSize);
}

export function buildPaletteFromPixels(
  data: ArrayLike<number>,
  paletteSize: number
): PaletteSwatch[] {
  const freq = new Map<number, number>();
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha === 0) continue;
    const r = data[i] & 0xf0;
    const g = data[i + 1] & 0xf0;
    const b = data[i + 2] & 0xf0;
    const key = (r << 16) | (g << 8) | b;
    freq.set(key, (freq.get(key) ?? 0) + 1);
  }

  const total = Math.max(1, data.length / 4);
  const sorted = [...freq.entries()].sort((a, b) => b[1] - a[1]);
  const size = Math.max(1, Math.min(10, Math.round(paletteSize)));

  return sorted.slice(0, size).map(([key, count]) => ({
    hex: `#${toHex2((key >> 16) & 0xff)}${toHex2((key >> 8) & 0xff)}${toHex2(key & 0xff)}`.toUpperCase(),
    count,
    percent: (count / total) * 100,
  }));
}