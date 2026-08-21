import { PDFDocument } from "pdf-lib";

export type PageSizeMode = "a4" | "letter" | "fit";
export type PageOrientation = "portrait" | "landscape";

export interface ImageToPdfResult {
  bytes: Uint8Array;
  pageCount: number;
}

export async function loadImageBytes(file: File): Promise<Uint8Array> {
  const buf = await file.arrayBuffer();
  return new Uint8Array(buf);
}

export async function imagesToPdf(
  files: File[],
  pageSize: PageSizeMode,
  orientation: PageOrientation
): Promise<ImageToPdfResult> {
  const doc = await PDFDocument.create();
  const margin = 36;
  const A4: [number, number] = [595.28, 841.89];
  const LETTER: [number, number] = [612, 792];

  for (const file of files) {
    const mime = file.type || "image/png";
    const bytes = await loadImageBytes(file);
    const image =
      mime === "image/jpeg" || mime === "image/jpg"
        ? await doc.embedJpg(bytes)
        : await doc.embedPng(bytes);

    let pw: number;
    let ph: number;
    if (pageSize === "fit") {
      pw = image.width;
      ph = image.height;
    } else {
      const base = pageSize === "a4" ? A4 : LETTER;
      pw = base[0];
      ph = base[1];
    }
    if (orientation === "landscape" && pw < ph) {
      [pw, ph] = [ph, pw];
    }
    if (orientation === "portrait" && pw > ph) {
      [pw, ph] = [ph, pw];
    }

    const page = doc.addPage([pw, ph]);
    const maxW = pw - margin * 2;
    const maxH = ph - margin * 2;
    const scale = Math.min(maxW / image.width, maxH / image.height, 1);
    const dw = image.width * scale;
    const dh = image.height * scale;
    page.drawImage(image, {
      x: (pw - dw) / 2,
      y: (ph - dh) / 2,
      width: dw,
      height: dh,
    });
  }

  return { bytes: await doc.save(), pageCount: doc.getPageCount() };
}