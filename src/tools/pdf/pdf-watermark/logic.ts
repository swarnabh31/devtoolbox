import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";

export interface WatermarkResult {
  bytes: Uint8Array;
  pageCount: number;
}

export function hexToRgb01(hex: string): { r: number; g: number; b: number } | null {
  const raw = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(raw)) return null;
  const n = parseInt(raw, 16);
  return { r: ((n >> 16) & 0xff) / 255, g: ((n >> 8) & 0xff) / 255, b: (n & 0xff) / 255 };
}

export async function watermarkPdf(
  file: File,
  text: string,
  fontSize: number,
  opacity: number,
  angle: number,
  colorHex: string
): Promise<WatermarkResult> {
  const doc = await PDFDocument.load(await file.arrayBuffer());
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const c = hexToRgb01(colorHex) ?? { r: 0, g: 0, b: 0 };
  const color = rgb(c.r, c.g, c.b);
  const pages = doc.getPages();

  for (const page of pages) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    const textHeight = font.heightAtSize(fontSize);
    const x = (width - textWidth) / 2;
    const y = (height - textHeight) / 2;
    page.drawText(text, {
      x,
      y,
      size: fontSize,
      font,
      color,
      rotate: degrees(angle),
      opacity: Math.max(0, Math.min(1, opacity)),
    });
  }

  return { bytes: await doc.save(), pageCount: pages.length };
}