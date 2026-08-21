// Shared assertion + utility helpers for test cases.
// Import from ../helpers (relative: ./helpers when inside benchmarks/).

export class SkipError extends Error {
  skip = true as boolean;
  constructor(message = "skipped") {
    super(message);
    this.name = "SkipError";
  }
}

/** Mark a case as skipped (not counted toward pass/fail). */
export function skip(message = "skipped"): never {
  throw new SkipError(message);
}

/** Throw an assertion failure with a clean single-line message. */
export function expect(cond: unknown, message = "expected truthy"): asserts cond {
  if (!cond) throw new Error(message);
}

export function expectEqual<T>(actual: T, expected: T, message?: string): void {
  if (actual !== expected) {
    throw new Error(
      message ??
        `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
    );
  }
}

export function expectDeepEqual<T>(actual: T, expected: T, message?: string): void {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(message ?? `expected ${e || "(empty)"}, got ${a || "(empty)"}`);
  }
}

export function expectIncludes(haystack: string, needle: string, message?: string): void {
  if (!haystack.includes(needle)) {
    throw new Error(
      message ?? `expected "${haystack.slice(0, 80)}..." to include "${needle}"`,
    );
  }
}

export function expectNotIncludes(haystack: string, needle: string, message?: string): void {
  if (haystack.includes(needle)) {
    throw new Error(message ?? `expected output NOT to include "${needle}"`);
  }
}

export function expectMatches(value: string, re: RegExp): void {
  if (!re.test(value)) {
    throw new Error(`expected "${value.slice(0, 80)}" to match ${re}`);
  }
}

export function expectNoThrow(fn: () => void, message?: string): void {
  try {
    fn();
  } catch (e) {
    throw new Error(message ?? `expected no throw, got: ${(e as Error).message}`);
  }
}

export function expectThrows(fn: () => void, message?: string): void {
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  if (!threw) throw new Error(message ?? "expected function to throw");
}

export interface Success<T> {
  success?: boolean;
  output?: T;
  error?: string;
}

/** Common shape: { success: true, output }. */
export function expectSuccess<T>(res: { success?: boolean; error?: string }): T | undefined {
  if (!res || res.success !== true || res.error) {
    throw new Error(
      `expected success:true, got success=${res?.success} error=${res?.error ?? "none"}`,
    );
  }
  return (res as { output?: T }).output;
}

/** Common shape: { success: false } for a validator given bad input. */
export function expectFailure(
  res: { success?: boolean; error?: string; line?: number; column?: number },
  requiresLine?: boolean,
): void {
  if (res.success === true) throw new Error("expected success:false");
  if (requiresLine && typeof res.line !== "number") {
    throw new Error("expected a numeric line number on validation error");
  }
}

export function expectType<T>(val: unknown, type: "string" | "number" | "boolean" | "object" | "array"): T {
  const actual = Array.isArray(val) ? "array" : typeof val;
  if (actual !== type) throw new Error(`expected ${type}, got ${actual}`);
  return val as T;
}

// ---- Deterministic pseudo-random (mulberry32) ----
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function randInts(rng: () => number, n: number, min: number, max: number): number[] {
  return Array.from({ length: n }, () => randInt(rng, min, max));
}

// ---- String utilities ----
export function randomString(rng: () => number, len: number): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(rng() * chars.length)];
  return out;
}

export function randomHex(rng: () => number, len: number): string {
  const chars = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(rng() * chars.length)];
  return out;
}

export function randomUrlSafe(rng: () => number, len: number): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(rng() * chars.length)];
  return out;
}
