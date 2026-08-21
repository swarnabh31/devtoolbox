// Dev helper: run a single category suite and print per-tool results.
// Usage: npx tsx benchmarks/check.ts <category>   (e.g. "json")
import { runSuite, type Suite } from "./core";
import { setupDom } from "./dom-setup";

async function main() {
  setupDom();
  const cat = process.argv[2];
  if (!cat) {
    console.error("usage: tsx benchmarks/check.ts <category>");
    process.exit(1);
  }
  let mod: { suite?: Suite };
  try {
    mod = await import(`./${cat}.ts`);
  } catch (e) {
    console.error(`FAILED TO IMPORT benchmarks/${cat}.ts:`, (e as Error).message);
    process.exit(1);
  }
  const suite = mod.suite;
  if (!suite) {
    console.error(`benchmarks/${cat}.ts did not export "suite"`);
    process.exit(1);
  }
  const results = await runSuite(suite);
  console.log(`\n=== ${suite.category} (${results.length} tools) ===`);
  for (const t of results) {
    const flag =
      t.status === "perfect"
        ? "OK  "
        : t.status === "needs-work"
          ? "~   "
          : t.status === "broken"
            ? "!!  "
            : "--  ";
    const score = t.score === null ? "--" : String(t.score).padStart(3);
    console.log(`${flag} ${score}  ${t.id}`);
    for (const c of t.cases) {
      if (c.outcome !== "pass") {
        console.log(
          `      ${c.outcome.toUpperCase()}  ${c.name}${c.detail ? "  -> " + c.detail : ""}`,
        );
      }
    }
  }
  const perfect = results.filter((r) => r.status === "perfect").length;
  const partial = results.filter((r) => r.status === "needs-work").length;
  const broken = results.filter((r) => r.status === "broken").length;
  const untested = results.filter((r) => r.status === "untested").length;
  console.log(
    `\nsummary: perfect=${perfect} needs-work=${partial} broken=${broken} untested=${untested}`,
  );
}

main().catch((e) => {
  console.error("runner error:", e);
  process.exit(1);
});
