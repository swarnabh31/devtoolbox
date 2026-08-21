const namedEntities: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#039;": "'",
  "&#39;": "'",
  "&apos;": "'",
};

export function encodeHtmlEntities(input: string): string {
  let out = "";
  for (const ch of input) {
    if (ch === "&") out += "&amp;";
    else if (ch === "<") out += "&lt;";
    else if (ch === ">") out += "&gt;";
    else if (ch === '"') out += "&quot;";
    else if (ch === "'") out += "&#039;";
    else out += ch;
  }
  return out;
}

export function decodeHtmlEntities(input: string): string {
  let out = "";
  let i = 0;
  while (i < input.length) {
    const amp = input.indexOf("&", i);
    if (amp === -1) {
      out += input.slice(i);
      break;
    }
    out += input.slice(i, amp);
    const semi = input.indexOf(";", amp);
    if (semi === -1) {
      out += input.slice(amp);
      break;
    }
    const token = input.slice(amp, semi + 1);
    const rest = token.slice(2, -1);

    if (/^[xX][0-9a-fA-F]+$/.test(rest)) {
      const cp = parseInt(rest.slice(1), 16);
      out += cp <= 0x10ffff ? String.fromCodePoint(cp) : token;
      i = semi + 1;
      continue;
    }
    if (/^[0-9]+$/.test(rest)) {
      const cp = parseInt(rest, 10);
      out += cp <= 0x10ffff ? String.fromCodePoint(cp) : token;
      i = semi + 1;
      continue;
    }
    if (namedEntities[token]) {
      out += namedEntities[token];
      i = semi + 1;
      continue;
    }
    out += token;
    i = semi + 1;
  }
  return out;
}