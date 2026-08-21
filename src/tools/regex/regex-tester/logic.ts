export interface RegexMatchResult {
  match: string;
  index: number;
  groups: string[];
}

export interface RegexTestOutput {
  isValid: boolean;
  error?: string;
  matches: RegexMatchResult[];
  matchCount: number;
}

export function testRegex(pattern: string, flags: string, text: string): RegexTestOutput {
  if (!pattern) {
    return { isValid: true, matches: [], matchCount: 0 };
  }

  try {
    const safeFlags = flags.includes("g") ? flags : flags + "g";
    const regex = new RegExp(pattern, safeFlags);
    const matches: RegexMatchResult[] = [];

    let match: RegExpExecArray | null;
    let limit = 0;

    while ((match = regex.exec(text)) !== null && limit < 1000) {
      limit++;
      matches.push({
        match: match[0],
        index: match.index,
        groups: match.slice(1),
      });

      if (!regex.global) break;
      if (match.index === regex.lastIndex) regex.lastIndex++;
    }

    return {
      isValid: true,
      matches,
      matchCount: matches.length,
    };
  } catch (err) {
    return {
      isValid: false,
      error: err instanceof Error ? err.message : "Invalid Regular Expression",
      matches: [],
      matchCount: 0,
    };
  }
}
