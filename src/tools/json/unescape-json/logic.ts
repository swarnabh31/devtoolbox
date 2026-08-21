export interface UnescapeResult {
  success: boolean;
  output: string;
  error?: string;
}

export function unescapeJsonString(input: string): UnescapeResult {
  let out = "";
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (c !== "\\") {
      out += c;
      continue;
    }
    i++;
    if (i >= input.length) {
      return { success: false, output: "", error: "Trailing backslash at end of input" };
    }
    const esc = input[i];
    switch (esc) {
      case '"':
        out += '"';
        break;
      case "'":
        out += "'";
        break;
      case "\\":
        out += "\\";
        break;
      case "/":
        out += "/";
        break;
      case "n":
        out += "\n";
        break;
      case "r":
        out += "\r";
        break;
      case "t":
        out += "\t";
        break;
      case "b":
        out += "\b";
        break;
      case "f":
        out += "\f";
        break;
      case "u": {
        const hex = input.slice(i + 1, i + 5);
        if (hex.length < 4 || !/^[0-9a-fA-F]{4}$/.test(hex)) {
          return { success: false, output: "", error: `Invalid \\u escape '\\u${hex}' at position ${i}` };
        }
        out += String.fromCharCode(parseInt(hex, 16));
        i += 4;
        break;
      }
      default:
        return { success: false, output: "", error: `Unknown escape sequence '\\${esc}' at position ${i}` };
    }
  }
  return { success: true, output: out };
}