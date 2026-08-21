import { PDFDocument, degrees } from "pdf-lib";

export type Rotation = 90 | 180 | 270;
export type ApplyMode = "all" | "range";

export interface RotateResult {
  bytes: Uint8Array;
  pageCount: number;
  rotatedCount: number;
}

export async function getPdfPageCount(file: File): Promise<number> {
  const doc = await PDFDocument.load(await file.arrayBuffer());
  return doc.getPageCount();
}

export async function rotatePdf(
  file: File,
  rotation: Rotation,
  mode: ApplyMode,
  from: number,
  to: number
): Promise<RotateResult> {
  const doc = await PDFDocument.load(await file.arrayBuffer());
  const pages = doc.getPages();
  const total = pages.length;

  let start = 1;
  let end = total;
  if (mode === "range") {
    start = Math.max(1, Math.floor(from));
    end = Math.min(total, Math.floor(to));
    if (start > end) throw new Error("From page must be ≤ To page.");
  }

  for (let i = start - 1; i < end; i++) {
    const current = pages[i].getRotation().angle;
    pages[i].setRotation(degrees((current + rotation) % 360));
  }

  return {
    bytes: await doc.save(),
    pageCount: total,
    rotatedCount: end - start + 1,
  };
}