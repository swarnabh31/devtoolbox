import type { Suite } from "./core";
import { expect, expectEqual, expectIncludes } from "./helpers";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { imagesToPdf } from "../src/tools/pdf/image-to-pdf/logic";
import { mergePdfs } from "../src/tools/pdf/pdf-merger/logic";
import {
  rotatePdf,
} from "../src/tools/pdf/pdf-rotator/logic";
import {
  splitAllPages,
  extractPageRange,
} from "../src/tools/pdf/pdf-splitter/logic";
import {
  watermarkPdf,
  hexToRgb01,
} from "../src/tools/pdf/pdf-watermark/logic";

// ---- fixture generators ----

// 1x1 black pixel PNG (valid base64 constant)
const TINY_PNG_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

function pngFile(): File {
  const bytes = new Uint8Array(Buffer.from(TINY_PNG_B64, "base64"));
  return new File([bytes], "pixel.png", { type: "image/png" });
}

async function makePdf(pageCount: number, w = 200, h = 300): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([w, h]);
    const font = await doc.embedFont(StandardFonts.Helvetica);
    page.drawText(`page-${i + 1}`, { x: 10, y: h - 20, size: 12, font });
  }
  return doc.save();
}

async function openPdf(bytes: Uint8Array): Promise<PDFDocument> {
  return PDFDocument.load(bytes);
}

function pdfFile(bytes: Uint8Array, name = "in.pdf"): File {
  return new File([bytes], name, { type: "application/pdf" });
}

function assertPdfMagic(bytes: Uint8Array): void {
  const head = String.fromCharCode(...bytes.subarray(0, 5));
  expectIncludes(head, "%PDF-");
}

export const suite: Suite = {
  category: "pdf",
  categoryLabel: "PDF",
  tools: [
    {
      id: "image-to-pdf",
      name: "Image to PDF",
      cases: [
        {
          name: "1 PNG -> valid single-page PDF",
          run: async () => {
            const res = await imagesToPdf([pngFile()], "a4", "portrait");
            expect(res.bytes.length > 0, "expected non-empty output");
            assertPdfMagic(res.bytes);
            expectEqual(res.pageCount, 1);
            const doc = await openPdf(res.bytes);
            expectEqual(doc.getPageCount(), 1);
          },
          expect: "png in -> %PDF- out, 1 page",
        },
        {
          name: "portrait A4 page size honored",
          run: async () => {
            const res = await imagesToPdf([pngFile()], "a4", "portrait");
            const doc = await openPdf(res.bytes);
            const { width, height } = doc.getPage(0).getSize();
            expect(height > width, "A4 portrait must be taller than wide");
          },
          expect: "a4+portrait -> height > width",
        },
        {
          name: "landscape orientation swaps page size",
          run: async () => {
            const res = await imagesToPdf([pngFile()], "a4", "landscape");
            const doc = await openPdf(res.bytes);
            const { width, height } = doc.getPage(0).getSize();
            expect(width > height, "A4 landscape must be wider than tall");
          },
          expect: "a4+landscape -> width > height",
        },
        {
          name: "2 images -> 2 pages, fit mode = image size",
          run: async () => {
            const res = await imagesToPdf([pngFile(), pngFile()], "fit", "portrait");
            expectEqual(res.pageCount, 2);
            const doc = await openPdf(res.bytes);
            expectEqual(doc.getPageCount(), 2);
            // fit mode with 1x1 image -> ~1pt page
            const { width, height } = doc.getPage(0).getSize();
            expect(width < 10 && height < 10, "fit mode should use native image size");
          },
          expect: "N images -> N pages; fit uses intrinsic dimensions",
        },
      ],
    },
    {
      id: "pdf-merger",
      name: "PDF Merger",
      cases: [
        {
          name: "merge two 1-page PDFs -> 2 pages",
          run: async () => {
            const a = await makePdf(1);
            const b = await makePdf(1);
            const res = await mergePdfs([pdfFile(a, "a.pdf"), pdfFile(b, "b.pdf")]);
            expectEqual(res.sourceCount, 2);
            expectEqual(res.pageCount, 2);
            assertPdfMagic(res.bytes);
            const doc = await openPdf(res.bytes);
            expectEqual(doc.getPageCount(), 2);
          },
          expect: "1p + 1p -> 2-page PDF",
        },
        {
          name: "page order preserved (per-source geometry in input order)",
          run: async () => {
            const a = await makePdf(1, 320, 240); // wider
            const b = await makePdf(1, 160, 400); // taller
            const res = await mergePdfs([pdfFile(a, "a.pdf"), pdfFile(b, "b.pdf")]);
            const doc = await openPdf(res.bytes);
            expectEqual(doc.getPage(0).getWidth(), 320, "a must come first");
            expectEqual(doc.getPage(0).getHeight(), 240);
            expectEqual(doc.getPage(1).getWidth(), 160, "b must come second");
            expectEqual(doc.getPage(1).getHeight(), 400);
          },
          expect: "merged pages retain source page geometry in order",
        },
        {
          name: "merge a 3-page PDF -> 3 pages",
          run: async () => {
            const a = await makePdf(3);
            const res = await mergePdfs([pdfFile(a, "big.pdf")]);
            expectEqual(res.pageCount, 3);
            const doc = await openPdf(res.bytes);
            expectEqual(doc.getPageCount(), 3);
          },
          expect: "single 3-page source -> 3-page merged doc",
        },
        {
          name: "3 sources (1+1+1) -> 3 pages, all re-openable",
          run: async () => {
            const a = await makePdf(1);
            const b = await makePdf(1);
            const c = await makePdf(1, 150, 150);
            const res = await mergePdfs([pdfFile(a), pdfFile(b), pdfFile(c)]);
            expectEqual(res.pageCount, 3);
            const doc = await openPdf(res.bytes);
            expectEqual(doc.getPageCount(), 3);
            expectEqual(doc.getPage(2).getWidth(), 150, "3rd source geometry preserved");
          },
          expect: "3 sources -> 3 pages, geometry per source intact",
        },
      ],
    },
    {
      id: "pdf-rotator",
      name: "PDF Rotator",
      cases: [
        {
          name: "rotate 90 -> rotation field 90",
          run: async () => {
            const bytes = await makePdf(1);
            const res = await rotatePdf(pdfFile(bytes), 90, "all", 1, 1);
            expectEqual(res.pageCount, 1);
            expectEqual(res.rotatedCount, 1);
            const doc = await openPdf(res.bytes);
            expectEqual(doc.getPage(0).getRotation().angle, 90);
          },
          expect: "90° rotation recorded on page",
        },
        {
          name: "rotate 180 and 270 valid",
          run: async () => {
            const bytes = await makePdf(1);
            for (const angle of [180, 270] as const) {
              const res = await rotatePdf(pdfFile(bytes), angle, "all", 1, 1);
              const doc = await openPdf(res.bytes);
              expectEqual(doc.getPage(0).getRotation().angle, angle);
            }
          },
          expect: "180°/270° accepted and stored",
        },
        {
          name: "cumulative rotation wraps at 360",
          run: async () => {
            let bytes = await makePdf(1);
            const r1 = await rotatePdf(pdfFile(bytes), 270, "all", 1, 1);
            bytes = r1.bytes;
            const r2 = await rotatePdf(pdfFile(bytes), 270, "all", 1, 1);
            const doc = await openPdf(r2.bytes);
            expectEqual(doc.getPage(0).getRotation().angle, 180, "(270+270)%360");
          },
          expect: "successive rotations accumulate mod 360",
        },
        {
          name: "range mode rotates only selected pages",
          run: async () => {
            const bytes = await makePdf(3);
            const res = await rotatePdf(pdfFile(bytes), 90, "range", 2, 2);
            expectEqual(res.rotatedCount, 1);
            const doc = await openPdf(res.bytes);
            expectEqual(doc.getPage(0).getRotation().angle, 0);
            expectEqual(doc.getPage(1).getRotation().angle, 90);
            expectEqual(doc.getPage(2).getRotation().angle, 0);
          },
          expect: "range 2..2 rotates only page 2",
        },
        {
          name: "reversed range throws",
          run: async () => {
            const bytes = await makePdf(3);
            let threw = false;
            try {
              await rotatePdf(pdfFile(bytes), 90, "range", 3, 1);
            } catch {
              threw = true;
            }
            expect(threw, "expected from>to to be rejected");
          },
          expect: "from > to rejected with error",
        },
      ],
    },
    {
      id: "pdf-splitter",
      name: "PDF Splitter",
      cases: [
        {
          name: "splitAllPages on 3-page doc -> 3 single-page PDFs",
          run: async () => {
            const bytes = await makePdf(3);
            const pages = await splitAllPages(pdfFile(bytes, "doc.pdf"));
            expectEqual(pages.length, 3);
            for (const p of pages) {
              assertPdfMagic(p.bytes);
              expectIncludes(p.name, "doc-page-");
              expect(p.dataUrl.startsWith("data:application/pdf;base64,"), "dataUrl mime");
              const doc = await openPdf(p.bytes);
              expectEqual(doc.getPageCount(), 1, "each split piece is 1 page");
            }
          },
          expect: "N pages -> N valid 1-page PDFs with numbered names",
        },
        {
          name: "extractPageRange single page -> 1 page",
          run: async () => {
            const bytes = await makePdf(3);
            const [piece] = await extractPageRange(pdfFile(bytes), 2, 2);
            expectEqual(piece.pageNumber, 2);
            expectIncludes(piece.name, "page-2");
            const doc = await openPdf(piece.bytes);
            expectEqual(doc.getPageCount(), 1);
          },
          expect: "extract page 2 only -> 1-page doc",
        },
        {
          name: "extractPageRange 2..3 -> 2 pages in order",
          run: async () => {
            const bytes = await makePdf(3);
            const [piece] = await extractPageRange(pdfFile(bytes), 2, 3);
            expectIncludes(piece.name, "pages-2-3");
            const doc = await openPdf(piece.bytes);
            expectEqual(doc.getPageCount(), 2);
          },
          expect: "range 2..3 -> 2-page doc",
        },
        {
          name: "full range 1..3 -> 3 pages",
          run: async () => {
            const bytes = await makePdf(3);
            const [piece] = await extractPageRange(pdfFile(bytes), 1, 3);
            const doc = await openPdf(piece.bytes);
            expectEqual(doc.getPageCount(), 3);
          },
          expect: "range covering all pages -> full doc",
        },
        {
          name: "reversed range throws",
          run: async () => {
            const bytes = await makePdf(3);
            let threw = false;
            try {
              await extractPageRange(pdfFile(bytes), 3, 1);
            } catch {
              threw = true;
            }
            expect(threw, "expected from>to to be rejected");
          },
          expect: "from > to rejected with error",
        },
      ],
    },
    {
      id: "pdf-watermark",
      name: "PDF Watermark",
      cases: [
        {
          name: "watermark applied -> re-openable single page, size grew",
          run: async () => {
            const orig = await makePdf(1);
            const res = await watermarkPdf(pdfFile(orig), "CONFIDENTIAL", 24, 0.5, 0, "#ff0000");
            expectEqual(res.pageCount, 1);
            assertPdfMagic(res.bytes);
            expect(res.bytes.length > orig.length, "watermarked PDF should grow");
            const doc = await openPdf(res.bytes);
            expectEqual(doc.getPageCount(), 1);
          },
          expect: "text watermark -> valid PDF, page count stable, size increases",
        },
        {
          name: "diagonal angle + low opacity accepted",
          run: async () => {
            const orig = await makePdf(1);
            const res = await watermarkPdf(pdfFile(orig), "DRAFT", 48, 0.1, 45, "#0000ff");
            assertPdfMagic(res.bytes);
            const doc = await openPdf(res.bytes);
            expectEqual(doc.getPageCount(), 1);
          },
          expect: "45° + opacity 0.1 still produces a readable PDF",
        },
        {
          name: "every page watermarked in a 3-page doc",
          run: async () => {
            const orig = await makePdf(3);
            const res = await watermarkPdf(pdfFile(orig), "SECRET", 18, 0.4, 0, "#00aa00");
            expectEqual(res.pageCount, 3);
            const doc = await openPdf(res.bytes);
            expectEqual(doc.getPageCount(), 3);
          },
          expect: "all pages receive the watermark",
        },
        {
          name: "hexToRgb01 parses and rejects bad input",
          run: () => {
            expectEqual(hexToRgb01("#ff0000")?.r, 1);
            expectEqual(hexToRgb01("00ff00")?.g, 1);
            expectEqual(hexToRgb01("nope"), null);
          },
          expect: "color helper: valid hex -> 0..1 channels, invalid -> null",
        },
      ],
    },
  ],
};
