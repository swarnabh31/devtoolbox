// Runtime WASM-backed encoders for AVIF and JXL.
//
// The wasm binaries are NOT fetched by @jsquash. Instead, the hosting code
// (wasm-init.ts in Vite, or the benchmark harness in Node) supplies raw wasm
// bytes to registerWasm(). We compile those bytes into a WebAssembly.Module
// and hand it to @jsquash's init(module) — the API shape that lets us pass
// the binary directly and sidesteps `import.meta.url` / locateFile fetching.
//
// registerWasm() is a synchronous, import-safe seam: importing this module
// never touches the network or the DOM, so it is safe to import from the
// esbuild-bundled benchmark harness as well as from index.tsx.

import encodeAvifDefault, { init as initAvifRaw } from "@jsquash/avif/encode";
import encodeJxlDefault, { init as initJxlRaw } from "@jsquash/jxl/encode";

// @jsquash's encode.init has two runtime call shapes (encode.js):
//   init(wasmModule, moduleOptionOverrides?)  -> we feed the binary ourselves
//   init(moduleOptionOverrides?)              -> it fetches the wasm itself
// The shipped .d.ts only types the second, so re-type to the runtime signature
// we actually rely on below.
type JsquashInit = (
  wasmModule: WebAssembly.Module,
  moduleOptionOverrides?: { locateFile?: (path: string) => string },
) => Promise<unknown>;
const initAvif: JsquashInit = initAvifRaw as unknown as JsquashInit;
const initJxl: JsquashInit = initJxlRaw as unknown as JsquashInit;

export type WasmFormat = "avif" | "jxl";

type Encoder = (
  data: ImageData,
  options?: Record<string, unknown>,
) => Promise<ArrayBuffer>;

const encoders: Record<WasmFormat, Encoder> = {
  avif: encodeAvifDefault as unknown as Encoder,
  jxl: encodeJxlDefault as unknown as Encoder,
};

// @jsquash's init() (encode.js) selects the *multithreaded* codec whenever
// wasm-feature-detect's threads() returns true — which it does in Chromium.
// The _mt codec spawns a pthread Web Worker via `new URL(..., import.meta.url)`;
// in an esbuild IIFE bundle import.meta.url is undefined, yielding "Failed to
// construct 'URL': Invalid URL". Node sidesteps this via isRunningInNode().
//
// threads() ultimately returns `WebAssembly.validate(threadsWasmBytes)` (a
// comma expression that discards the MessageChannel probe), so to force the
// single-threaded codec we override WebAssembly.validate to return false for
// exactly the synchronous window inside init(). The single-threaded *_enc.js
// codec is a normal web emscripten build that uses the injected precompiled
// module and fetches nothing — the same proven path Node's benchmarks exercise.
function withThreadsDetectionDisabled<T>(fn: () => T): T {
  const WA = (
    globalThis as unknown as { WebAssembly?: { validate?: (b: BufferSource) => boolean } }
  ).WebAssembly;
  if (!WA || typeof WA.validate !== "function") return fn();
  const original = WA.validate;
  try {
    (WA as { validate: unknown }).validate = () => false;
  } catch {
    return fn();
  }
  try {
    return fn();
  } finally {
    WA.validate = original;
  }
}

// The codecs' top-level code runs at init time:
//   if (Module["locateFile"]) { wasmBinaryFile = "X.wasm"; ... }
//   else { wasmBinaryFile = new URL("X.wasm", import.meta.url).href }
// In an esbuild IIFE bundle import.meta.url is undefined, so the else-branch
// throws "Failed to construct 'URL': Invalid URL". Supplying Module locateFile
// takes the safe branch; the wasm bytes themselves still come from the
// precompiled WebAssembly.Module passed in arg 1 (via instantiateWasm), so the
// string locateFile returns is never fetched.
const moduleOverrides = { locateFile: (path: string) => path };

const initFns: Record<WasmFormat, (m: WebAssembly.Module) => Promise<unknown>> = {
  avif: (m) => withThreadsDetectionDisabled(() => initAvif(m, moduleOverrides)),
  jxl: (m) => withThreadsDetectionDisabled(() => initJxl(m, moduleOverrides)),
};

const modules: Record<WasmFormat, WebAssembly.Module | null> = {
  avif: null,
  jxl: null,
};

// @jsquash's init() must run exactly once per encoder. Cache the promise so
// repeat encode() calls reuse the running runtime; drop the cache on failure
// so a retry can re-init (e.g. after a registration change / HMR).
const ready: Record<WasmFormat, Promise<unknown> | null> = {
  avif: null,
  jxl: null,
};

export function hasWasm(format: WasmFormat): boolean {
  return modules[format] !== null;
}

export function registerWasm(
  format: WasmFormat,
  bytes: ArrayBuffer | Uint8Array,
): void {
  const buf = bytes instanceof Uint8Array ? bytes.buffer : bytes;
  modules[format] = new WebAssembly.Module(buf);
  ready[format] = null;
}

async function ensureReady(format: WasmFormat): Promise<void> {
  const module = modules[format];
  if (!module) {
    throw new Error(
      `WASM for ${format.toUpperCase()} was never registered. Import the wasm ` +
        `initializer or call registerWasm("${format}", wasmBytes) first.`,
    );
  }
  if (!ready[format]) {
    ready[format] = initFns[format](module).catch((err) => {
      ready[format] = null;
      throw err;
    });
  }
  await ready[format];
}

function imageData(
  width: number,
  height: number,
  rgba: Uint8ClampedArray,
): ImageData {
  return { data: rgba, width, height } as ImageData;
}

function toBuffer(x: ArrayBuffer | Uint8Array): ArrayBuffer {
  return x instanceof ArrayBuffer ? x : (x.buffer as ArrayBuffer);
}

export async function encodeAvif(
  width: number,
  height: number,
  rgba: Uint8ClampedArray,
  options: Record<string, unknown> = {},
): Promise<Uint8Array> {
  await ensureReady("avif");
  const out = await encoders.avif(imageData(width, height, rgba), {
    quality: 50,
    ...options,
  });
  return new Uint8Array(toBuffer(out));
}

export async function encodeJxl(
  width: number,
  height: number,
  rgba: Uint8ClampedArray,
  options: Record<string, unknown> = {},
): Promise<Uint8Array> {
  await ensureReady("jxl");
  const out = await encoders.jxl(imageData(width, height, rgba), {
    effort: 7,
    quality: 75,
    ...options,
  });
  return new Uint8Array(toBuffer(out));
}
