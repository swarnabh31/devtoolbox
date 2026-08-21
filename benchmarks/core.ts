// Core benchmark harness: types + a tool-level runner.
// Each test case runs in isolation; a failing case is recorded (never thrown)
// so a single bad assertion can't abort the whole suite.

export const CATEGORIES = [
  "ai",
  "color",
  "crypto",
  "css",
  "date",
  "encoder",
  "github",
  "image",
  "json",
  "markdown",
  "pdf",
  "regex",
  "text",
  "uuid",
] as const;

export type CategoryId = (typeof CATEGORIES)[number];

export interface TestCase {
  name: string;
  run: () => void | Promise<void>;
  /** Optional: expected behavior label surfaced in the report when it fails. */
  expect?: string;
}

export interface ToolConfig {
  /** toolId, e.g. "json-formatter" */
  id: string;
  /** Display name (defaults to id). */
  name?: string;
  /** Short marketing/limitation note shown in Benchmark.md. */
  note?: string;
  cases: TestCase[];
}

export interface Suite {
  category: CategoryId;
  categoryLabel: string;
  tools: ToolConfig[];
}

export type CaseOutcome = "pass" | "fail" | "skip";

export interface CaseResult {
  name: string;
  expect?: string;
  outcome: CaseOutcome;
  detail?: string;
  ms: number;
}

export type ToolStatus = "perfect" | "needs-work" | "broken" | "untested";

export interface ToolResult {
  category: CategoryId;
  categoryLabel: string;
  id: string;
  name: string;
  note?: string;
  cases: CaseResult[];
  passed: number;
  failed: number;
  skipped: number;
  runnable: number;
  score: number | null;
  status: ToolStatus;
}

export interface RunSummary {
  totalTools: number;
  totalCases: number;
  passed: number;
  failed: number;
  skipped: number;
  avgScore: number;
  byCategory: Record<
    CategoryId,
    { tools: number; passed: number; failed: number; skipped: number; score: number }
  >;
  perfect: number;
  needsWork: number;
  broken: number;
  untested: number;
}

const CASE_TIMEOUT_MS = 3000;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`timed out after ${ms}ms`));
    }, ms);
    promise
      .then((v) => {
        clearTimeout(timer);
        resolve(v);
      })
      .catch((e) => {
        clearTimeout(timer);
        reject(e);
      });
  });
}

function classify(score: number | null): ToolStatus {
  if (score === null) return "untested";
  if (score >= 100) return "perfect";
  if (score >= 70) return "needs-work";
  return "broken";
}

function scoreFor(passed: number, failed: number): number | null {
  const denom = passed + failed;
  if (denom === 0) return null;
  return Math.round((100 * passed) / denom);
}

export async function runTool(suite: Suite, tool: ToolConfig): Promise<ToolResult> {
  const cases: CaseResult[] = [];
  let passed = 0;
  let failed = 0;
  let skipped = 0;

  for (const c of tool.cases) {
    const started = performance.now();
    try {
      await withTimeout(Promise.resolve().then(() => c.run()), CASE_TIMEOUT_MS, c.name);
      const ms = Math.round(performance.now() - started);
      cases.push({ name: c.name, expect: c.expect, outcome: "pass", ms });
      passed++;
    } catch (e) {
      const ms = Math.round(performance.now() - started);
      const err = e as Error;
      const isSkip =
        err instanceof Error &&
        (err as unknown as { skip?: boolean }).skip === true;
      if (isSkip) {
        cases.push({
          name: c.name,
          expect: c.expect,
          outcome: "skip",
          detail: err.message,
          ms,
        });
        skipped++;
      } else {
        const firstLine = (err.message || String(err)).split("\n")[0];
        cases.push({
          name: c.name,
          expect: c.expect,
          outcome: "fail",
          detail: firstLine,
          ms,
        });
        failed++;
      }
    }
  }

  const runnable = passed + failed;
  const score = scoreFor(passed, failed);
  return {
    category: suite.category,
    categoryLabel: suite.categoryLabel,
    id: tool.id,
    name: tool.name ?? tool.id,
    note: tool.note,
    cases,
    passed,
    failed,
    skipped,
    runnable,
    score,
    status: classify(score),
  };
}

export async function runSuite(suite: Suite): Promise<ToolResult[]> {
  const results: ToolResult[] = [];
  for (const tool of suite.tools) {
    results.push(await runTool(suite, tool));
  }
  return results;
}

export function summarize(all: ToolResult[]): RunSummary {
  const byCategory = Object.fromEntries(
    CATEGORIES.map((c) => [
      c,
      { tools: 0, passed: 0, failed: 0, skipped: 0, score: 0 },
    ]),
  ) as RunSummary["byCategory"];

  let totalTools = 0;
  let totalCases = 0;
  let passed = 0;
  let failed = 0;
  let skipped = 0;
  let perfect = 0;
  let needsWork = 0;
  let broken = 0;
  let untested = 0;
  const scored: number[] = [];

  for (const t of all) {
    totalTools++;
    totalCases += t.cases.length;
    passed += t.passed;
    failed += t.failed;
    skipped += t.skipped;
    if (t.status === "perfect") perfect++;
    else if (t.status === "needs-work") needsWork++;
    else if (t.status === "broken") broken++;
    else untested++;

    const c = byCategory[t.category];
    c.tools++;
    c.passed += t.passed;
    c.failed += t.failed;
    c.skipped += t.skipped;
    if (t.score !== null) scored.push(t.score);
  }

  for (const c of Object.values(byCategory)) {
    const denom = c.passed + c.failed;
    c.score = denom === 0 ? 0 : Math.round((100 * c.passed) / denom);
  }

  const avgScore = scored.length
    ? Math.round(scored.reduce((a, b) => a + b, 0) / scored.length)
    : 0;

  return {
    totalTools,
    totalCases,
    passed,
    failed,
    skipped,
    avgScore,
    byCategory,
    perfect,
    needsWork,
    broken,
    untested,
  };
}
