export type DiffKind = "added" | "removed" | "changed";

export interface DiffEntry {
  path: string;
  kind: DiffKind;
  from?: string;
  to?: string;
}

export interface JsonDiffResult {
  added: DiffEntry[];
  removed: DiffEntry[];
  changed: DiffEntry[];
  addedCount: number;
  removedCount: number;
  changedCount: number;
  error?: string;
}

function pathToKey(segments: (string | number)[]): string {
  let path = "$";
  for (const seg of segments) {
    if (typeof seg === "number") {
      path += `[${seg}]`;
    } else if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(seg)) {
      path += `.${seg}`;
    } else {
      path += `["${seg.replace(/"/g, '\\"')}"]`;
    }
  }
  return path;
}

function stringify(value: unknown): string {
  if (value === undefined) return "undefined";
  if (typeof value === "string") return `"${value}"`;
  if (value === null) return "null";
  return JSON.stringify(value);
}

export function diffJson(aText: string, bText: string): JsonDiffResult {
  const empty: JsonDiffResult = { added: [], removed: [], changed: [], addedCount: 0, removedCount: 0, changedCount: 0 };

  let a: unknown;
  let b: unknown;
  try {
    a = JSON.parse(aText);
  } catch (e) {
    return { ...empty, error: `Invalid JSON in input A: ${e instanceof Error ? e.message : "parse error"}` };
  }
  try {
    b = JSON.parse(bText);
  } catch (e) {
    return { ...empty, error: `Invalid JSON in input B: ${e instanceof Error ? e.message : "parse error"}` };
  }

  const added: DiffEntry[] = [];
  const removed: DiffEntry[] = [];
  const changed: DiffEntry[] = [];

  function compare(x: unknown, y: unknown, segments: (string | number)[]) {
    const xIsArray = Array.isArray(x);
    const yIsArray = Array.isArray(y);

    if (xIsArray && yIsArray) {
      const len = Math.max(x.length, y.length);
      for (let i = 0; i < len; i++) {
        if (i >= x.length) {
          added.push({ path: pathToKey([...segments, i]), kind: "added", to: stringify(y[i]) });
        } else if (i >= y.length) {
          removed.push({ path: pathToKey([...segments, i]), kind: "removed", from: stringify(x[i]) });
        } else {
          compare(x[i], y[i], [...segments, i]);
        }
      }
      return;
    }

    if (
      x !== null &&
      y !== null &&
      typeof x === "object" &&
      typeof y === "object" &&
      !xIsArray &&
      !yIsArray
    ) {
      const xObj = x as Record<string, unknown>;
      const yObj = y as Record<string, unknown>;
      const keys = new Set([...Object.keys(xObj), ...Object.keys(yObj)]);
      for (const key of keys) {
        if (!(key in xObj)) {
          added.push({ path: pathToKey([...segments, key]), kind: "added", to: stringify(yObj[key]) });
        } else if (!(key in yObj)) {
          removed.push({ path: pathToKey([...segments, key]), kind: "removed", from: stringify(xObj[key]) });
        } else {
          compare(xObj[key], yObj[key], [...segments, key]);
        }
      }
      return;
    }

    if (x !== y) {
      changed.push({ path: pathToKey(segments), kind: "changed", from: stringify(x), to: stringify(y) });
    }
  }

  compare(a, b, []);

  return {
    added,
    removed,
    changed,
    addedCount: added.length,
    removedCount: removed.length,
    changedCount: changed.length,
  };
}