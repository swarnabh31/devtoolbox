export interface DedupeOptions {
  caseSensitive: boolean;
  trimWhitespace: boolean;
  sortResult: boolean;
  removeEmptyLines: boolean;
}

export interface DedupeResult {
  output: string;
  duplicatesRemoved: number;
  totalLines: number;
}

export function dedupeLines(input: string, opts: DedupeOptions): DedupeResult {
  let lines = input.split(/\r?\n/);
  if (opts.trimWhitespace) lines = lines.map((l) => l.trim());
  if (opts.removeEmptyLines) lines = lines.filter((l) => l.length > 0);

  const seen = new Set<string>();
  const unique: string[] = [];
  let duplicates = 0;

  for (const line of lines) {
    const key = opts.caseSensitive ? line : line.toLowerCase();
    if (seen.has(key)) {
      duplicates++;
    } else {
      seen.add(key);
      unique.push(line);
    }
  }

  if (opts.sortResult) {
    unique.sort((a, b) =>
      a.localeCompare(b, undefined, {
        sensitivity: opts.caseSensitive ? "variant" : "base",
      })
    );
  }

  return { output: unique.join("\n"), duplicatesRemoved: duplicates, totalLines: lines.length };
}