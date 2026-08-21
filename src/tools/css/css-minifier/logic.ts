export interface CssResult {
  success: boolean;
  output: string;
  inputBytes: number;
  outputBytes: number;
  error?: string;
}

const TOKEN_PLACEHOLDER = "\u0000S";
const COMMENT_PLACEHOLDER = "\u0000C";

function protect(input: string): { text: string; tokens: string[] } {
  const tokens: string[] = [];
  let text = input.replace(/url\(\s*(['"]?)([\s\S]*?)\1\s*\)/gi, (m) => {
    tokens.push(m);
    return `${TOKEN_PLACEHOLDER}${tokens.length - 1}\u0000`;
  });
  text = text.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (m) => {
    tokens.push(m);
    return `${TOKEN_PLACEHOLDER}${tokens.length - 1}\u0000`;
  });
  return { text, tokens };
}

function restore(text: string, tokens: string[]): string {
  return text.replace(/\u0000S(\d+)\u0000/g, (_, i: string) => tokens[Number(i)] ?? "");
}

export function minifyCss(input: string): CssResult {
  if (!input.trim()) {
    return { success: false, output: "", inputBytes: 0, outputBytes: 0, error: "Input CSS is empty" };
  }
  const withoutComments = input.replace(/\/\*[\s\S]*?\*\//g, "");
  const { text, tokens } = protect(withoutComments);
  const stripped = text
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
  const output = restore(stripped, tokens);
  return {
    success: true,
    output,
    inputBytes: new Blob([input]).size,
    outputBytes: new Blob([output]).size,
  };
}

export function prettyCss(input: string): CssResult {
  if (!input.trim()) {
    return { success: false, output: "", inputBytes: 0, outputBytes: 0, error: "Input CSS is empty" };
  }
  const comments: string[] = [];
  const noComments = input.replace(/\/\*[\s\S]*?\*\//g, (m) => {
    comments.push(m);
    return `${COMMENT_PLACEHOLDER}${comments.length - 1}\u0000`;
  });
  const { text, tokens } = protect(noComments);

  const formatted = text
    .replace(/\s+/g, " ")
    .replace(/\s*{\s*/g, "{\n")
    .replace(/\s*}\s*/g, "\n}\n")
    .replace(/\s*;\s*/g, ";\n")
    .replace(/(?<!:):(?![:\s])/g, ": ")
    .replace(/\s*,\s+/g, ", ");

  const lines = formatted.split("\n").map((l) => l.trim()).filter(Boolean);
  const out: string[] = [];
  let depth = 0;
  for (const raw of lines) {
    const closes = (raw.match(/}/g) ?? []).length;
    const opens = (raw.match(/{/g) ?? []).length;
    depth = Math.max(0, depth - closes);
    out.push("  ".repeat(depth) + raw);
    depth += opens;
  }

  const restoredTokens = restore(out.join("\n"), tokens);
  const output = restoredTokens.replace(
    /\u0000C(\d+)\u0000/g,
    (_, i: string) => comments[Number(i)] ?? ""
  );
  return {
    success: true,
    output,
    inputBytes: new Blob([input]).size,
    outputBytes: new Blob([output]).size,
  };
}

export const SAMPLE_CSS = `/* Reset */
* {
  margin : 0;
  padding: 0;
}

.card {  background: #fff ;
  border-radius : 8px ;
 box-shadow: 0 2px 8px rgba(0,0,0,.1);
  transition : all .3s ease;
}
.card:hover { transform : translateY(-4px); }

.btn{display:inline-block;padding:8px 16px;color:#fff;background:#3b82f6;border-radius:6px}`;