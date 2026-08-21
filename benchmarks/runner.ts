// Main benchmark orchestrator: runs every category suite, aggregates results,
// and prints a final scored report. Exit code is non-zero if any runnable case
// fails, so it can gate CI.
// Usage: npx tsx benchmarks/runner.ts   (or `npm run benchmark`)
import { CATEGORIES, runSuite, summarize, type Suite, type ToolResult } from "./core";
import { setupDom } from "./dom-setup";

async function loadAllSuites(): Promise<Suite[]> {
  const suites: Suite[] = [];
  for (const cat of CATEGORIES) {
    let mod: { suite?: Suite };
    try {
      mod = (await import(`./${cat}.ts`)) as { suite?: Suite };
    } catch (e) {
      console.error(`FAILED TO IMPORT benchmarks/${cat}.ts:`, (e as Error).message);
      process.exit(1);
    }
    if (!mod.suite) {
      console.error(`benchmarks/${cat}.ts did not export "suite"`);
      process.exit(1);
    }
    suites.push(mod.suite);
  }
  return suites;
}

const STATUS_FLAG: Record<string, string> = {
  perfect: "OK  ",
  "needs-work": "~   ",
  broken: "!!  ",
  untested: "--  ",
};

function runFlag(r: ToolResult): string {
  return STATUS_FLAG[r.status] ?? "?   ";
}

async function main() {
  setupDom();
  const started = Date.now();
  const suites = await loadAllSuites();

  const all: ToolResult[] = [];
  for (const suite of suites) {
    const results = await runSuite(suite);
    all.push(...results);
  }

  const summary = summarize(all);

  // ---- per-category sections ----
  for (const suite of suites) {
    const results = all.filter((r) => r.category === suite.category);
    console.log(`\n=== ${suite.categoryLabel} (${results.length} tools) ===`);
    for (const t of results) {
      const score = t.score === null ? " --" : String(t.score).padStart(3);
      console.log(`${runFlag(t)} ${score}  ${t.name}`);
      for (const c of t.cases) {
        if (c.outcome !== "pass") {
          console.log(
            `      ${c.outcome.toUpperCase()}  ${c.name}${c.detail ? "  -> " + c.detail : ""}`,
          );
        }
      }
    }
  }

  // ---- final scored report ----
  const secs = Math.round((Date.now() - started) / 1000);
  console.log("\n" + "=".repeat(56));
  console.log(`DEVT_TOOLBOX BENCHMARK SUMMARY (${secs}s)`);
  console.log("=".repeat(56));
  console.log(
    `tools:  ${summary.totalTools}   cases: ${summary.totalCases}   ` +
      `pass: ${summary.passed}   fail: ${summary.failed}   skip: ${summary.skipped}`,
  );
  console.log(
    `status: perfect=${summary.perfect}  needs-work=${summary.needsWork}  ` +
      `broken=${summary.broken}  untested=${summary.untested}`,
  );

  const scored = CATEGORIES.map((c) => {
    const s = summary.byCategory[c];
    return { c, ...s };
  });
  scored.sort((a, b) => b.score - a.score);

  console.log("\nby category (sorted):");
  for (const row of scored) {
    const bar = "█".repeat(Math.round(row.score / 5)) + "░".repeat(20 - Math.round(row.score / 5));
    console.log(
      `  ${row.c.padEnd(10)} ${String(row.score).padStart(3)}  ${bar}  ` +
        `${row.tools} tools, ${row.passed}p/${row.failed}f/${row.skipped}s`,
    );
  }

  const runnable = summary.passed + summary.failed;
  const overall = runnable === 0 ? 0 : Math.round((100 * summary.passed) / runnable);
  console.log(`\nOVERALL SCORE: ${overall}% (${summary.passed}/${runnable} runnable cases passed)`);

  // Gate CI if anything failed.
  if (summary.failed > 0) {
    process.exit(1);
  }
}

main().catch((e) => {
  console.error("runner error:", e);
  process.exit(1);
});
