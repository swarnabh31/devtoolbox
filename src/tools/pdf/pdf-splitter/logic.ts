import { PDFDocument } from "pdf-lib";

export interface SplitPage {
  bytes: Uint8Array;
  pageNumber: number;
  name: string;
  dataUrl: string;
}

function bytesToDataUrl(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:application/pdf;base64,${btoa(binary)}`;
}

export async function getPdfPageCount(file: File): Promise<number> {
  const doc = await PDFDocument.load(await file.arrayBuffer());
  return doc.getPageCount();
}

export async function splitAllPages(file: File): Promise<SplitPage[]> {
  const src = await PDFDocument.load(await file.arrayBuffer());
  const total = src.getPageCount();
  const base = file.name.replace(/\.pdf$/i, "");
  const out: SplitPage[] = [];
  for (let i = 0; i < total; i++) {
    const doc = await PDFDocument.create();
    const [page] = await doc.copyPages(src, [i]);
    doc.addPage(page);
    const bytes = await doc.save();
    const name = `${base}-page-${String(i + 1).padStart(2, "0")}.pdf`;
    out.push({ bytes, pageNumber: i + 1, name, dataUrl: bytesToDataUrl(bytes) });
  }
  return out;
}

export async function extractPageRange(
  file: File,
  from: number,
  to: number
): Promise<SplitPage[]> {
  const src = await PDFDocument.load(await file.arrayBuffer());
  const total = src.getPageCount();
  const start = Math.max(1, Math.floor(from));
  const end = Math.min(total, Math.floor(to));
  if (start > end || start < 1 || end > total) {
    throw new Error(`Invalid range — document has ${total} page(s).`);
  }
  const base = file.name.replace(/\.pdf$/i, "");
  const doc = await PDFDocument.create();
  for (let i = start - 1; i < end; i++) {
    const [page] = await doc.copyPages(src, [i]);
    doc.addPage(page);
  }
  const bytes = await doc.save();
  const suffix = start === end ? `page-${start}` : `pages-${start}-${end}`;
  return [
    {
      bytes,
      pageNumber: start,
      name: `${base}-${suffix}.pdf`,
      dataUrl: bytesToDataUrl(bytes),
    },
  ];
}