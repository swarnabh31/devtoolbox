export interface EscapeOptions {
  escapeDoubleQuotes: boolean;
  escapeSingleQuotes: boolean;
  escapeNewlines: boolean;
  escapeBackslashes: boolean;
}

export function escapeJsonString(input: string, options: EscapeOptions): string {
  let out = "";
  for (const ch of input) {
    if (ch === "\\" && options.escapeBackslashes) {
      out += "\\\\";
      continue;
    }
    if (ch === '"' && options.escapeDoubleQuotes) {
      out += '\\"';
      continue;
    }
    if (ch === "'" && options.escapeSingleQuotes) {
      out += "\\'";
      continue;
    }
    if (ch === "\n" && options.escapeNewlines) {
      out += "\\n";
      continue;
    }
    if (ch === "\r" && options.escapeNewlines) {
      out += "\\r";
      continue;
    }
    if (ch === "\t" && options.escapeNewlines) {
      out += "\\t";
      continue;
    }
    if (ch === "\b" && options.escapeNewlines) {
      out += "\\b";
      continue;
    }
    if (ch === "\f" && options.escapeNewlines) {
      out += "\\f";
      continue;
    }
    out += ch;
  }
  return out;
}