// Vite adapter: resolves the @jsquash wasm binaries as static assets (via
// `?url`), fetches them, compiles them into WebAssembly.Modules and hands
// them to the runtime encoder seam (encoders.ts).
//
// Import this module ONCE (side-effect only) before any convertImage() call
// in a browser build. In the Node benchmark harness this module is NOT used —
// the harness supplies the same wasm bytes through registerWasm() directly.
//
// It is safe to import repeatedly; registrations are idempotent and the
// fetch/compile happens once per format.

import avifWasmUrl from "@jsquash/avif/codec/enc/avif_enc.wasm?url";
import jxlWasmUrl from "@jsquash/jxl/codec/enc/jxl_enc.wasm?url";

import { registerWasm, type WasmFormat } from "./encoders";

let promise: Promise<void> | null = null;

async function loadWasm(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch wasm asset (${res.status}) for ${url}`);
  }
  return res.arrayBuffer();
}

export function initWasmEncoders(): Promise<void> {
  if (promise) return promise;
  promise = (async () => {
    const jobs: Array<{ fmt: WasmFormat; url: string }> = [
      { fmt: "avif", url: avifWasmUrl },
      { fmt: "jxl", url: jxlWasmUrl },
    ];
    await Promise.all(
      jobs.map(async ({ fmt, url }) => {
        const buf = await loadWasm(url);
        registerWasm(fmt, buf);
      }),
    );
  })();
  promise.catch(() => {
    promise = null;
  });
  return promise;
}

// Auto-start on import so callers only need to `import "./wasm-init"`.
void initWasmEncoders();
