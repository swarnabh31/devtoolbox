export interface CleanOptions {
  htmlTags: boolean;
  controlChars: boolean;
  collapseWhitespace: boolean;
  emojiSymbols: boolean;
}

export interface CleanResult {
  output: string;
  removedCount: number;
}

const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const EMOJI_SYMBOL_RE =
  /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2300}-\u{23FF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}]/gu;

export function cleanText(input: string, opts: CleanOptions): CleanResult {
  let out = input;
  let removed = 0;

  const track = (before: string, after: string) => {
    removed += before.length - after.length;
  };

  if (opts.htmlTags) {
    const before = out;
    out = out.replace(/<[^>]*>/g, "");
    track(before, out);
  }

  if (opts.controlChars) {
    const before = out;
    out = out.replace(CONTROL_RE, "");
    track(before, out);
  }

  if (opts.emojiSymbols) {
    const before = out;
    out = out.replace(EMOJI_SYMBOL_RE, "");
    track(before, out);
  }

  if (opts.collapseWhitespace) {
    const before = out;
    out = out
      .replace(/[ \t]+/g, " ")
      .replace(/ *\n */g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    track(before, out);
  }

  return { output: out, removedCount: removed };
}