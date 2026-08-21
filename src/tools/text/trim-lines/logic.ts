export interface TrimOptions {
  trimLeading: boolean;
  trimTrailing: boolean;
  collapseInner: boolean;
  removeEmpty: boolean;
}

export interface TrimResult {
  output: string;
  changedLines: number;
}

export function trimLines(input: string, opts: TrimOptions): TrimResult {
  const lines = input.split("\n");
  let changed = 0;

  const result = lines.map((line) => {
    let out = line;
    if (opts.trimLeading) out = out.replace(/^\s+/, "");
    if (opts.trimTrailing) out = out.replace(/\s+$/, "");
    if (opts.collapseInner) out = out.replace(/\s+/g, " ");
    if (opts.removeEmpty && out.trim() === "") out = "";
    if (out !== line) changed++;
    return out;
  });

  const output = opts.removeEmpty ? result.filter((l) => l !== "").join("\n") : result.join("\n");
  return { output, changedLines: changed };
}