import type { Suite } from "./core";
import {
  expect,
  expectEqual,
  expectDeepEqual,
  expectIncludes,
  skip,
} from "./helpers";

import {
  rawBase64,
  dataUrlMime,
  htmlImgTag,
  baseName as encoderBaseName,
  fileToDataUrl,
} from "../src/tools/image/base64-image-encoder/logic";
import { extractPalette, buildPaletteFromPixels } from "../src/tools/image/color-extractor/logic";
import { parseExif } from "../src/tools/image/exif-metadata-viewer/logic";
import { fileSizeLabel as compressorSizeLabel, dataUrlToBlob as compressorBlob } from "../src/tools/image/image-compressor/logic";
import {
  convertImage,
  baseName as converterBaseName,
  dataUrlToBlob as converterBlob,
} from "../src/tools/image/image-format-converter/logic";
import {
  computeTargetDimensions,
  fileSizeLabel as resizerSizeLabel,
  dataUrlToBlob as resizerBlob,
} from "../src/tools/image/image-resizer/logic";

// ---- synthetic-file shims (logic funcs only touch .name / .type / .arrayBuffer) ----
function fakeFile(name: string): File {
  return { name } as unknown as File;
}
function fakeFileWithType(name: string, type: string): File {
  return { name, type } as unknown as File;
}

// ---- synthetic JPEG / EXIF builders (big-endian "MM") ----
const be16 = (n: number): number[] => [(n >> 8) & 0xff, n & 0xff];
const be32 = (n: number): number[] => [
  (n >>> 24) & 0xff,
  (n >>> 16) & 0xff,
  (n >>> 8) & 0xff,
  n & 0xff,
];
const beAscii = (s: string): number[] => [
  ...Array.from(s).map((c) => c.charCodeAt(0)),
  0,
];
const beRational = (num: number, den: number): number[] => [
  ...be32(num),
  ...be32(den),
];
const entry = (
  tag: number,
  type: number,
  count: number,
  valueOrOffset: number[],
): number[] => [...be16(tag), ...be16(type), ...be32(count), ...valueOrOffset];

/**
 * Layout (TIFF-relative offsets, 12-byte IFD entries, no trailing next-IFD):
 *   0..7     header (MM, 0x002A, IFD0 ptr -> 8)
 *   8..9     IFD0 count (4)
 *   10..57   IFD0 entries: Make->122, Orientation=6, ExIF ptr->58, GPS ptr->72
 *   58..59   ExIF IFD count (1)
 *   60..71   ExIF entry: Exposure Time -> 130
 *   72..73   GPS IFD count (4)
 *   74..121  GPS entries: LatRef N, Latitude->138, LonRef E, Longitude->162
 *   122..129 "TestCam\0" (8)
 *   130..137 1/250 rational (8)
 *   138..161 40/1, 26/1, 46/1 (24)
 *   162..185 79/1, 58/1, 56/1 (24)
 */
function makeSyntheticExifJpeg(): Uint8Array {
  const make = 122, expTime = 130, lat = 138, lon = 162;
  const tiff: number[] = [
    0x4d, 0x4d,
    ...be16(0x002a),
    ...be32(8),
    ...be16(4),
    entry(0x0110, 2, 7, be32(make)),
    entry(0x0112, 3, 1, [...be16(6), 0, 0]),
    entry(0x8769, 4, 1, be32(58)),
    entry(0x8825, 4, 1, be32(72)),
    ...be16(1),
    entry(0x829a, 5, 1, be32(expTime)),
    ...be16(4),
    entry(0x0001, 2, 1, [0x4e, 0, 0, 0]),
    entry(0x0002, 5, 3, be32(lat)),
    entry(0x0003, 2, 1, [0x45, 0, 0, 0]),
    entry(0x0004, 5, 3, be32(lon)),
    ...beAscii("TestCam"),
    ...beRational(1, 250),
    ...beRational(40, 1),
    ...beRational(26, 1),
    ...beRational(46, 1),
    ...beRational(79, 1),
    ...beRational(58, 1),
    ...beRational(56, 1),
  ].flat();
  const payload = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00, ...tiff];
  const jpeg: number[] = [
    0xff, 0xd8,
    0xff, 0xe1,
    ...be16(2 + payload.length),
    ...payload,
  ];
  return new Uint8Array(jpeg);
}
function fakeFileWithBuffer(buf: Uint8Array): File {
  return { arrayBuffer: async () => buf.buffer } as unknown as File;
}

export const suite: Suite = {
  category: "image",
  categoryLabel: "Image",
  tools: [
    {
      id: "base64-image-encoder",
      name: "Base64 Image Encoder",
      note: "fileToDataUrl now runs under Node via the jsdom bootstrap (real File + FileReader). String/data-URL helpers and baseName are also tested.",
      cases: [
        {
          name: "rawBase64 strips the data-URL prefix",
          run: () => expectEqual(rawBase64("data:image/png;base64,AAAA"), "AAAA"),
        },
        {
          name: "rawBase64 passes through strings without a comma",
          run: () => expectEqual(rawBase64("plainbase64"), "plainbase64"),
        },
        {
          name: "dataUrlMime extracts image/png",
          run: () => expectEqual(dataUrlMime("data:image/png;base64,xx"), "image/png"),
        },
        {
          name: "dataUrlMime stops at semicolon params",
          run: () =>
            expectEqual(
              dataUrlMime("data:text/plain;charset=utf-8,hi"),
              "text/plain",
            ),
        },
        {
          name: "dataUrlMime falls back to octet-stream",
          run: () =>
            expectEqual(dataUrlMime("https://example.com/a.png"), "application/octet-stream"),
        },
        {
          name: "htmlImgTag renders an <img> tag",
          run: () =>
            expectEqual(
              htmlImgTag("data:x;base64,AA", "alt text"),
              '<img src="data:x;base64,AA" alt="alt text" />',
            ),
        },
        {
          name: "baseName strips extension",
          run: () => expectEqual(encoderBaseName(fakeFile("photos/holiday.png")), "photos/holiday"),
        },
        {
          name: "baseName keeps names without an extension",
          run: () => expectEqual(encoderBaseName(fakeFile("README")), "README"),
        },
        {
          name: "fileToDataUrl encodes a File to a data URL",
          run: async () => {
            const file = new File(["hello"], "hello.txt", { type: "text/plain" });
            const url = await fileToDataUrl(file);
            expect(url.startsWith("data:text/plain;base64,"), `bad prefix: ${url.slice(0, 40)}`);
            expectEqual(rawBase64(url), "aGVsbG8=");
          },
          expect: "FileReader.readAsDataURL -> data:text/plain;base64,...",
        },
      ],
    },
    {
      id: "color-extractor",
      name: "Color Extractor",
      note: "Pure palette math is tested via buildPaletteFromPixels with synthetic RGBA rows (no canvas needed). The browser decode path (File + HTMLImageElement + canvas) is DOM-only and untested.",
      cases: [
        {
          name: "dominant color buckets correctly (0xf0 mask)",
          run: () => {
            // 205 & 0xf0 == 192 (0xC0), 206 & 0xf0 == 192 -> same bucket
            const data = new Uint8ClampedArray([
              205, 205, 205, 255,
              206, 206, 206, 255,
              0, 0, 0, 255,
              255, 0, 0, 255,
            ]);
            const p = buildPaletteFromPixels(data, 10);
            expectEqual(p.length, 3);
            expectEqual(p[0].hex, "#C0C0C0");
            expectEqual(p[0].count, 2);
            expectEqual(p[0].percent, 50);
          },
          expect: "pixels in same 0xf0 bucket merge; hex is #C0C0C0",
        },
        {
          name: "fully transparent pixels are skipped",
          run: () => {
            const data = new Uint8ClampedArray([
              10, 20, 30, 0,   // alpha 0 -> skipped
              10, 20, 30, 255, // alpha 255 -> counted
            ]);
            const p = buildPaletteFromPixels(data, 10);
            expectEqual(p.length, 1);
            expectEqual(p[0].count, 1);
          },
          expect: "alpha-0 pixels don't enter the palette",
        },
        {
          name: "paletteSize clamps to 1..10",
          run: () => {
            const data = new Uint8ClampedArray([
              0, 0, 0, 255,
              255, 0, 0, 255,
              0, 255, 0, 255,
            ]);
            expectEqual(buildPaletteFromPixels(data, 1).length, 1);
            expectEqual(buildPaletteFromPixels(data, 999).length, 3);
          },
          expect: "respects paletteSize; can't fabricate colors",
        },
      ],
    },
    {
      id: "exif-metadata-viewer",
      name: "EXIF Metadata Viewer",
      note: "parseExif only needs file.arrayBuffer(), so it is fully tested against synthetic big-endian (MM) JPEG/EXIF bytes covering IFD0, the Exif IFD chain, GPS IFD and fraction formatting.",
      cases: [
        {
          name: "non-JPEG bytes -> hasExif:false + JPEG error",
          run: async () => {
            const res = await parseExif(fakeFileWithBuffer(new Uint8Array([1, 2, 3])));
            expectEqual(res.hasExif, false);
            expect(res.error, "expected an error");
            expectIncludes(res.error, "JPEG");
          },
        },
        {
          name: "JPEG SOI/EOI only -> no EXIF found",
          run: async () => {
            const res = await parseExif(fakeFileWithBuffer(new Uint8Array([0xff, 0xd8, 0xff, 0xd9])));
            expectEqual(res.hasExif, false);
            expect(res.error, "expected an error");
            expectIncludes(res.error, "EXIF");
          },
        },
        {
          name: "JFIF APP0 (non-Exif) -> no EXIF found",
          run: async () => {
            const jfif = new Uint8Array([
              0xff, 0xd8,
              0xff, 0xe0, 0x00, 0x10,
              0x4a, 0x46, 0x49, 0x46, 0x00,
              0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00,
            ]);
            const res = await parseExif(fakeFileWithBuffer(jfif));
            expectEqual(res.hasExif, false);
            expect(res.error, "expected an error");
          },
        },
        {
          name: "synthetic EXIF: Camera Model parsed from IFD0",
          run: async () => {
            const res = await parseExif(fakeFileWithBuffer(makeSyntheticExifJpeg()));
            expect(res.hasExif, "hasExif should be true");
            const model = res.fields.find((f) => f.name === "Camera Model");
            expect(model, "Camera Model field missing");
            expectEqual(model!.value, "TestCam");
          },
        },
        {
          name: "synthetic EXIF: Orientation 6 enriched with description",
          run: async () => {
            const res = await parseExif(fakeFileWithBuffer(makeSyntheticExifJpeg()));
            const orient = res.fields.find((f) => f.name === "Orientation");
            expect(orient, "Orientation field missing");
            expectIncludes(orient!.value, "6");
            expectIncludes(orient!.value, "Rotate 90");
          },
        },
        {
          name: "synthetic EXIF: Exif IFD Exposure Time 1/250 -> 0.004",
          run: async () => {
            const res = await parseExif(fakeFileWithBuffer(makeSyntheticExifJpeg()));
            const exp = res.fields.find((f) => f.name === "Exposure Time");
            expect(exp, "Exposure Time field missing");
            expectEqual(exp!.value, "0.004");
          },
        },
        {
          name: "synthetic EXIF: GPS 40°26'46\"N 79°58'56\"E resolved",
          run: async () => {
            const res = await parseExif(fakeFileWithBuffer(makeSyntheticExifJpeg()));
            expect(res.gps, "gps missing");
            expectEqual(res.gps!.latRef, "N");
            expectEqual(res.gps!.lonRef, "E");
            expect(
              Math.abs(res.gps!.lat - (40 + 26 / 60 + 46 / 3600)) < 1e-4,
              `lat ${res.gps!.lat}`,
            );
            expect(
              Math.abs(res.gps!.lon - (79 + 58 / 60 + 56 / 3600)) < 1e-4,
              `lon ${res.gps!.lon}`,
            );
          },
        },
        {
          name: "IFD pointer fields are filtered from output",
          run: async () => {
            const res = await parseExif(fakeFileWithBuffer(makeSyntheticExifJpeg()));
            expect(
              !res.fields.some((f) =>
                ["Exif IFD Pointer", "GPS IFD Pointer"].includes(f.name),
              ),
              "pointer fields should be filtered out",
            );
            expect(res.rawHex.length > 0, "expected a hex dump");
          },
        },
      ],
    },
    {
      id: "image-compressor",
      name: "Image Compressor",
      note: "compressImage needs a real rasterizer: jsdom's HTMLImageElement is a non-decoding stub (onload never fires, naturalWidth stays 0) and jsdom's <canvas> has no 2d context, so it can't run under Node (skipped). fileSizeLabel and dataUrlToBlob (Node global Blob/atob) are tested.",
      cases: [
        {
          name: "fileSizeLabel byte / KB / MB boundaries",
          run: () => {
            expectEqual(compressorSizeLabel(500), "500 B");
            expectEqual(compressorSizeLabel(1024), "1.0 KB");
            expectEqual(compressorSizeLabel(1536), "1.5 KB");
            expectEqual(compressorSizeLabel(1024 * 1024), "1.00 MB");
            expectEqual(compressorSizeLabel(5 * 1024 * 1024), "5.00 MB");
          },
        },
        {
          name: "dataUrlToBlob decodes payload + mime",
          run: () => {
            const blob = compressorBlob("data:image/png;base64,AAEC");
            expectEqual(blob.type, "image/png");
            expectEqual(blob.size, 3);
          },
        },
        {
          name: "dataUrlToBlob falls back to octet-stream mime",
          run: () => {
            const blob = compressorBlob("data,AA==");
            expectEqual(blob.type, "application/octet-stream");
          },
        },
        {
          name: "compressImage re-encodes to jpeg/webp",
          run: () => skip(
            "browser-only: needs a real 2d canvas rasterizer (jsdom has none). Covered by the Playwright/Chromium suite: `npm run benchmark:browser`",
          ),
        },
      ],
    },
    {
      id: "image-format-converter",
      name: "Image Format Converter",
      note: "Real conversion needs a real rasterizer (jsdom's Image is a non-decoding stub and jsdom canvas has no 2d context), so it can't run under Node (skipped). The SVG->PNG early-return special case, baseName and dataUrlToBlob are tested; the MIME_TO_EXT table is private.",
      cases: [
        {
          name: "convertImage(svg, png) early-returns the SVG passthrough",
          run: async () => {
            const res = await convertImage(
              fakeFileWithType("logo.svg", "image/svg+xml"),
              "png",
            );
            expectDeepEqual(res, { dataUrl: "", size: 0, width: 0, height: 0, extension: ".svg" });
          },
        },
        {
          name: "baseName strips extension",
          run: () =>
            expectEqual(converterBaseName(fakeFile("archive photo.jpeg")), "archive photo"),
        },
        {
          name: "dataUrlToBlob decodes payload + mime",
          run: () => {
            const blob = converterBlob("data:image/webp;base64,AAEC");
            expectEqual(blob.type, "image/webp");
            expectEqual(blob.size, 3);
          },
        },
        {
          name: "convertImage rasterizes to target format",
          run: () => skip(
            "browser-only: needs a real 2d canvas rasterizer (jsdom has none). Covered by the Playwright/Chromium suite: `npm run benchmark:browser`",
          ),
        },
      ],
    },
    {
      id: "image-resizer",
      name: "Image Resizer",
      note: "resizeImageToDataUrl needs a real rasterizer (jsdom Image is non-decoding and jsdom canvas has no 2d context), so it can't run under Node (skipped). computeTargetDimensions (percent clamping, aspect-lock ratio math), fileSizeLabel and dataUrlToBlob are fully tested.",
      cases: [
        {
          name: "pixels, no aspect lock -> exact target dims",
          run: () =>
            expectDeepEqual(
              computeTargetDimensions(1000, 500, 400, 300, "pixels", false),
              { width: 400, height: 300 },
            ),
        },
        {
          name: "1-px minimum clamp for zero input",
          run: () =>
            expectDeepEqual(
              computeTargetDimensions(1000, 500, 0, 0, "pixels", false),
              { width: 1, height: 1 },
            ),
        },
        {
          name: "percent 50% scales both dims",
          run: () =>
            expectDeepEqual(
              computeTargetDimensions(1000, 500, 50, 0, "percent", true),
              { width: 500, height: 250 },
            ),
        },
        {
          name: "percent clamped to 1% minimum",
          run: () =>
            expectDeepEqual(
              computeTargetDimensions(1000, 500, 0, 0, "percent", true),
              { width: 10, height: 5 },
            ),
        },
        {
          name: "percent clamped to 1000% maximum",
          run: () =>
            expectDeepEqual(
              computeTargetDimensions(1000, 500, 5000, 0, "percent", true),
              { width: 10000, height: 5000 },
            ),
        },
        {
          name: "aspect lock: target too wide -> width shrinks to ratio",
          run: () =>
            expectDeepEqual(
              computeTargetDimensions(1000, 500, 400, 100, "pixels", true),
              { width: 200, height: 100 },
            ),
        },
        {
          name: "aspect lock: target too tall -> height shrinks to ratio",
          run: () =>
            expectDeepEqual(
              computeTargetDimensions(1000, 500, 400, 300, "pixels", true),
              { width: 400, height: 200 },
            ),
        },
        {
          name: "aspect lock: exact-ratio target unchanged",
          run: () =>
            expectDeepEqual(
              computeTargetDimensions(1000, 500, 400, 200, "pixels", true),
              { width: 400, height: 200 },
            ),
        },
        {
          name: "invalid source dims -> error result",
          run: () =>
            expectDeepEqual(
              computeTargetDimensions(0, 500, 400, 300, "pixels", false),
              { width: 0, height: 0, error: "Source image has invalid dimensions." },
            ),
        },
        {
          name: "BUG: aspect lock + width 0 (single-dim input) preserves height",
          expect:
            "height 250 with aspect lock should yield 500x250, but width 0 is clamped to 1 first and the single-dimension branches at image-resizer/logic.ts:60-63 are unreachable -> result collapses to 1x1",
          run: () =>
            expectDeepEqual(
              computeTargetDimensions(1000, 500, 0, 250, "pixels", true),
              { width: 500, height: 250 },
            ),
        },
        {
          name: "fileSizeLabel byte / KB / MB boundaries",
          run: () => {
            expectEqual(resizerSizeLabel(500), "500 B");
            expectEqual(resizerSizeLabel(1536), "1.5 KB");
            expectEqual(resizerSizeLabel(1024 * 1024), "1.00 MB");
          },
        },
        {
          name: "dataUrlToBlob decodes payload + mime",
          run: () => {
            const blob = resizerBlob("data:image/png;base64,AAEC");
            expectEqual(blob.type, "image/png");
            expectEqual(blob.size, 3);
          },
        },
        {
          name: "resizeImageToDataUrl resizes via canvas",
          run: () => skip(
            "browser-only: needs a real 2d canvas rasterizer (jsdom has none). Covered by the Playwright/Chromium suite: `npm run benchmark:browser`",
          ),
        },
      ],
    },
  ],
};
