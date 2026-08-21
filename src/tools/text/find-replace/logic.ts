export interface FindReplaceOptions {
  useRegex: boolean;
  caseSensitive: boolean;
}

export interface FindReplaceResult {
  output: string;
  matchCount: number;
  error?: string;
}

export function findReplace(
  input: string,
  find: string,
  replace: string,
  opts: FindReplaceOptions
): FindReplaceResult {
  if (!find) {
    return { output: input, matchCount: 0, error: "Find pattern is empty." };
  }

  try {
    const pattern = opts.useRegex
      ? find
      : find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const flags = opts.caseSensitive ? "g" : "gi";
    const regex = new RegExp(pattern, flags);
    const matchCount = (input.match(regex) || []).length;
    const output = input.replace(regex, () => replace);
    return { output, matchCount };
  } catch (e) {
    return {
      output: input,
      matchCount: 0,
      error: e instanceof Error ? e.message : "Invalid regular expression.",
    };
  }
}