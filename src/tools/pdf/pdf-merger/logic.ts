import { PDFDocument } from "pdf-lib";

export interface MergeResult {
  bytes: Uint8Array;
  pageCount: number;
  sourceCount: number;
}

export async function mergePdfs(files: File[]): Promise<MergeResult> {
  const merged = await PDFDocument.create();
  for (const file of files) {
    const src = await PDFDocument.load(await file.arrayBuffer());
    const pages = await merged.copyPages(src, src.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }
  return {
    bytes: await merged.save(),
    pageCount: merged.getPageCount(),
    sourceCount: files.length,
  };
}