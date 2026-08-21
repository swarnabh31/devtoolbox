// In-page harness for the browser-only canvas rasterization functions.
// This file is bundled by esbenchmarks/browser.ts and executed INSIDE Chromium
// (via page.addScriptTag), where `document`, `Image`, `File`, `atob` and a real
// 2d canvas context are all available. It exposes window.runCanvasBenchmark().

import { compressImage } from "../src/tools/image/image-compressor/logic";
import { convertImage } from "../src/tools/image/image-format-converter/logic";
import {
  registerWasm,
  type WasmFormat,
} from "../src/tools/image/image-format-converter/encoders";
import { resizeImageToDataUrl } from "../src/tools/image/image-resizer/logic";

// benchmarks/browser.ts injects window.__JSQUASH_WASM__ = { avif, jxl } as
// base64 strings BEFORE this bundle runs. Decode + register each so
// convertImage() (which routes to @jsquash for avif/jxl) has a working
// encoder. Safe no-op if the globals are absent (e.g. running outside the
// Playwright harness).
function registerWasmFromGlobals(): void {
  const g = (window as unknown as { __JSQUASH_WASM__?: Record<string, string> })
    .__JSQUASH_WASM__;
  if (!g) return;
  for (const fmt of ["avif", "jxl"] as WasmFormat[]) {
    const b64 = g[fmt];
    if (!b64) continue;
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const buf = bytes.buffer as ArrayBuffer;
    registerWasm(fmt, buf);
  }
}

function assert(cond: unknown, msg: string): void {
  if (!cond) throw new Error(msg);
}

function fileFromDataURL(dataUrl: string, name: string, type: string): File {
  const comma = dataUrl.indexOf(",");
  assert(comma >= 0, "data URL is missing the payload comma");
  const bin = atob(dataUrl.slice(comma + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], name, { type });
}

/** Encode a brand-new, decodable PNG into a real browser File (synchronous). */
function makePngFile(width: number, height: number): File {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  assert(ctx, "Chromium did not provide a 2d context");
  ctx.fillStyle = "#ff3b30";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#34c759";
  ctx.fillRect(width >> 1, height >> 1, width - (width >> 1), height - (height >> 1));
  return fileFromDataURL(c.toDataURL("image/png"), "sample.png", "image/png");
}

/** Decode a data URL's base64 payload into raw bytes (no browser decode). */
function dataUrlBytes(dataUrl: string): Uint8Array {
  const comma = dataUrl.indexOf(",");
  assert(comma >= 0, "data URL is missing the payload comma");
  const bin = atob(dataUrl.slice(comma + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/** Prove a produced data URL is a real, decodable image and read its dims. */
function dimsOf(dataUrl: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve({ w: im.naturalWidth, h: im.naturalHeight });
    im.onerror = () => reject(new Error("produced image could not be decoded"));
    im.src = dataUrl;
  });
}

interface CanvasCaseResult {
  name: string;
  ok: boolean;
  detail?: Record<string, unknown>;
  error?: string;
}

async function runCanvasBenchmark(): Promise<{ cases: CanvasCaseResult[] }> {
  const cases: CanvasCaseResult[] = [];
    async function record(
      name: string,
      fn: () => Promise<Record<string, unknown>>,
    ): Promise<void> {
      try {
        const detail = await fn();
        cases.push({ name, ok: true, detail });
      } catch (e) {
        cases.push({ name, ok: false, error: e instanceof Error ? e.message : String(e) });
      }
    }

  const src = 8;
  const file = makePngFile(src, src);

  await record("compressImage -> jpeg", async () => {
    const r = await compressImage(file, 0.5, "jpeg");
    assert(r.dataUrl.startsWith("data:image/jpeg;base64,"), "bad jpeg mime");
    assert(r.size > 0, "output size must be positive");
    const d = await dimsOf(r.dataUrl);
    assert(d.w === src && d.h === src, `decoded dims ${d.w}x${d.h}`);
    return { size: r.size, decoded: `${d.w}x${d.h}` };
  });

  await record("compressImage -> webp", async () => {
    const r = await compressImage(file, 0.5, "webp");
    assert(r.dataUrl.startsWith("data:image/webp"), "bad webp mime");
    assert(r.size > 0, "output size must be positive");
    const d = await dimsOf(r.dataUrl);
    assert(d.w === src && d.h === src, `decoded dims ${d.w}x${d.h}`);
    return { size: r.size, decoded: `${d.w}x${d.h}` };
  });

  await record("compressImage quality parameter accepted (q=0.2)", async () => {
    const r = await compressImage(file, 0.2, "jpeg");
    assert(r.dataUrl.startsWith("data:image/jpeg;base64,"), "bad jpeg mime");
    assert(r.size > 0, "output size must be positive");
    await dimsOf(r.dataUrl);
    return { size: r.size };
  });

  await record("convertImage -> png", async () => {
    const r = await convertImage(file, "png");
    assert(r.dataUrl.startsWith("data:image/png"), "bad png mime");
    assert(r.extension === ".png", `extension is ${r.extension}`);
    assert(r.width === src && r.height === src, `dims ${r.width}x${r.height}`);
    const d = await dimsOf(r.dataUrl);
    assert(d.w === src && d.h === src, `decoded ${d.w}x${d.h}`);
    return { size: r.size, extension: r.extension, decoded: `${d.w}x${d.h}` };
  });

  await record("convertImage -> jpeg", async () => {
    const r = await convertImage(file, "jpeg");
    assert(r.dataUrl.startsWith("data:image/jpeg"), "bad jpeg mime");
    assert(r.extension === ".jpg", `extension is ${r.extension}`);
    const d = await dimsOf(r.dataUrl);
    assert(d.w === src && d.h === src, `decoded ${d.w}x${d.h}`);
    return { size: r.size, extension: r.extension, decoded: `${d.w}x${d.h}` };
  });

  await record("convertImage -> webp", async () => {
    const r = await convertImage(file, "webp");
    assert(r.dataUrl.startsWith("data:image/webp"), "bad webp mime");
    assert(r.extension === ".webp", `extension is ${r.extension}`);
    const d = await dimsOf(r.dataUrl);
    assert(d.w === src && d.h === src, `decoded ${d.w}x${d.h}`);
    return { size: r.size, extension: r.extension, decoded: `${d.w}x${d.h}` };
  });

  registerWasmFromGlobals();

  await record("convertImage -> avif (WASM)", async () => {
    const r = await convertImage(file, "avif");
    assert(r.dataUrl.startsWith("data:image/avif"), `bad avif mime (${r.dataUrl.slice(0, 40)})`);
    assert(r.extension === ".avif", `extension is ${r.extension}`);
    assert(r.size > 0, "size must be positive");
    assert(r.width === src && r.height === src, `dims ${r.width}x${r.height}`);
    // ISO-BMFF (AVIF) boxes always start with "ftyp" at byte 4.
    const b = dataUrlBytes(r.dataUrl);
    assert(b[0] === 0 && b[1] === 0 && b[2] === 0 && b[3] >= 8, "avif missing ftyp box header");
    assert(b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70, "avif magic is not 'ftyp'");
    return { size: r.size, extension: r.extension, dims: `${r.width}x${r.height}` };
  });

  await record("convertImage -> jxl (WASM)", async () => {
    const r = await convertImage(file, "jxl");
    assert(r.dataUrl.startsWith("data:image/jxl"), `bad jxl mime (${r.dataUrl.slice(0, 40)})`);
    assert(r.extension === ".jxl", `extension is ${r.extension}`);
    assert(r.size > 0, "size must be positive");
    assert(r.width === src && r.height === src, `dims ${r.width}x${r.height}`);
    // JXL signature: 0xFF 0x0A at bytes 0..1 (ISO/IEC 15234-23).
    const b = dataUrlBytes(r.dataUrl);
    assert(b[0] === 0xFF && b[1] === 0x0A, "jxl magic is not 0xFF 0x0A");
    return { size: r.size, extension: r.extension, dims: `${r.width}x${r.height}` };
  });

  await record("resizeImageToDataUrl -> 12x6 (upscale)", async () => {
    const r = await resizeImageToDataUrl(file, 12, 6);
    assert(r.dataUrl.startsWith("data:image/png"), "bad png mime");
    assert(r.width === 12 && r.height === 6, `dims ${r.width}x${r.height}`);
    assert(r.size > 0, "size must be positive");
    const d = await dimsOf(r.dataUrl);
    assert(d.w === 12 && d.h === 6, `decoded ${d.w}x${d.h}`);
    return { size: r.size, decoded: `${d.w}x${d.h}` };
  });

  await record("resizeImageToDataUrl -> 2x2 (downscale)", async () => {
    const r = await resizeImageToDataUrl(file, 2, 2);
    assert(r.dataUrl.startsWith("data:image/png"), "bad png mime");
    assert(r.width === 2 && r.height === 2, `dims ${r.width}x${r.height}`);
    assert(r.size > 0, "size must be positive");
    const d = await dimsOf(r.dataUrl);
    assert(d.w === 2 && d.h === 2, `decoded ${d.w}x${d.h}`);
    return { size: r.size, decoded: `${d.w}x${d.h}` };
  });

  return { cases };
}

(globalThis as { runCanvasBenchmark?: unknown }).runCanvasBenchmark = runCanvasBenchmark;
