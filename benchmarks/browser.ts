// Browser benchmark runner.
//
// The Node/jsdom suite (runner.ts) cannot exercise the three canvas
// rasterization functions — jsdom's <img> never fires onload and jsdom's
// <canvas> has no 2d context. This runner bundles those functions with
// esbuild and runs them inside a real headless Chromium via the Playwright
// library API, then reports pass/fail in the same style as the Node suite.
//
//   npx tsx benchmarks/browser.ts        (or: npm run benchmark:browser)

import * as path from "node:path";
import * as fs from "node:fs";
import esbuild from "esbuild";
import { chromium } from "playwright";

const root = process.cwd();

// @jsquash is bundled WITHOUT any `?url` imports (encoders.ts is
// esbuild-safe). The wasm binaries therefore have to be smuggled into the
// page some other way: read them from disk here, base64-encode them, and
// expose them as window.__JSQUASH_WASM__ BEFORE the bundle runs. The bundle
// (canvas-harness.ts) decodes + compiles them via registerWasm().
function wasmInjection(): string {
  const jobs: Array<{ fmt: "avif" | "jxl"; file: string }> = [
    {
      fmt: "avif",
      file: path.join(
        root,
        "node_modules",
        "@jsquash",
        "avif",
        "codec",
        "enc",
        "avif_enc.wasm",
      ),
    },
    {
      fmt: "jxl",
      file: path.join(
        root,
        "node_modules",
        "@jsquash",
        "jxl",
        "codec",
        "enc",
        "jxl_enc.wasm",
      ),
    },
  ];
  const parts = jobs.map(({ fmt, file }) => {
    if (!fs.existsSync(file)) {
      throw new Error(`Missing wasm binary for ${fmt}: ${file}`);
    }
    const b64 = fs.readFileSync(file).toString("base64");
    return `${fmt}:"${b64}"`;
  });
  return `window.__JSQUASH_WASM__ = { ${parts.join(", ")} };`;
}

async function bundleHarness(): Promise<string> {
  const entry = path.join(root, "benchmarks", "canvas-harness.ts");
  const result = await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    format: "iife",
    target: "es2022",
    write: false,
    logLevel: "silent",
  });
  const out = result.outputFiles[0];
  if (!out) throw new Error("esbuild produced no output");
  return out.text;
}

interface HarnessCase {
  name: string;
  ok: boolean;
  detail?: Record<string, unknown>;
  error?: string;
}

async function main(): Promise<void> {
  const code = await bundleHarness();

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (e) {
    console.error("Could not launch Chromium:", (e as Error).message);
    console.error(
      "Run `npx playwright install chromium` to download the browser, then retry.",
    );
    process.exitCode = 1;
    return;
  }

  try {
    const page = await browser.newPage();
    await page.setContent("<!doctype html><html><head></head><body></body></html>");
    await page.addScriptTag({ content: wasmInjection() });
    await page.addScriptTag({ content: code });

    const out: { cases: HarnessCase[] } = await page.evaluate(
      () =>
        (window as unknown as { runCanvasBenchmark: () => Promise<{ cases: HarnessCase[] }> })
          .runCanvasBenchmark(),
    );

    let pass = 0;
    let fail = 0;
    console.log("\nBrowser canvas suite (Playwright / headless Chromium)");
    for (const c of out.cases) {
      if (c.ok) {
        pass++;
        console.log(`\u2713 ${c.name}  (${JSON.stringify(c.detail ?? {})})`);
      } else {
        fail++;
        console.log(`\u2717 ${c.name}  -> ${c.error}`);
      }
    }
    console.log(`\nBrowser canvas: ${pass} passed, ${fail} failed (of ${out.cases.length})`);
    if (fail > 0) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
