export type DiffLineType = "added" | "removed" | "same";

export interface DiffLine {
  type: DiffLineType;
  line: string;
  lineNumber: number;
}

export interface DiffResult {
  lines: DiffLine[];
  added: number;
  removed: number;
  unchanged: number;
}

export function diffLines(original: string, changed: string): DiffResult {
  const a = original.split("\n");
  const b = changed.split("\n");
  const n = a.length;
  const m = b.length;

  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      lines.push({ type: "same", line: a[i], lineNumber: i + 1 });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ type: "removed", line: a[i], lineNumber: i + 1 });
      i++;
    } else {
      lines.push({ type: "added", line: b[j], lineNumber: j + 1 });
      j++;
    }
  }
  while (i < n) {
    lines.push({ type: "removed", line: a[i], lineNumber: i + 1 });
    i++;
  }
  while (j < m) {
    lines.push({ type: "added", line: b[j], lineNumber: j + 1 });
    j++;
  }

  const added = lines.filter((l) => l.type === "added").length;
  const removed = lines.filter((l) => l.type === "removed").length;
  const unchanged = lines.filter((l) => l.type === "same").length;

  return { lines, added, removed, unchanged };
}