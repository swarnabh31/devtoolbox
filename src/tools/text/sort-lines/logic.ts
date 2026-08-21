export type SortMode = "alphabetical" | "natural" | "numeric" | "length" | "reverse" | "random";
export type SortDirection = "asc" | "desc";

export interface SortOptions {
  mode: SortMode;
  direction: SortDirection;
  caseInsensitive: boolean;
  removeDuplicates: boolean;
}

const collator = new Intl.Collator(undefined, { numeric: true });

function numericValue(line: string): number {
  const num = parseFloat(line.replace(/[^0-9.\-]/g, ""));
  return isNaN(num) ? -Infinity : num;
}

function lineKey(line: string, opts: SortOptions): string | number {
  if (opts.mode === "numeric") return numericValue(line);
  if (opts.mode === "length") return line.length;
  return opts.caseInsensitive ? line.toLowerCase() : line;
}

function compareKeys(a: string | number, b: string | number, direction: SortDirection): number {
  const mult = direction === "asc" ? 1 : -1;
  if (typeof a === "number" && typeof b === "number") return (a - b) * mult;
  const ca = collator.compare(String(a), String(b));
  return ca * mult;
}

export function sortLines(input: string, opts: SortOptions): string[] {
  let lines = input.split(/\r?\n/);

  if (opts.mode === "reverse") {
    lines = [...lines].reverse();
  } else if (opts.mode === "random") {
    for (let i = lines.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lines[i], lines[j]] = [lines[j], lines[i]];
    }
  } else {
    lines = [...lines].sort((a, b) => compareKeys(lineKey(a, opts), lineKey(b, opts), opts.direction));
  }

  if (opts.removeDuplicates) {
    const seen = new Set<string>();
    lines = lines.filter((l) => {
      const key = opts.caseInsensitive ? l.toLowerCase() : l;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  return lines;
}