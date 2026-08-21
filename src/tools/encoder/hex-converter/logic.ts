export interface ConvertResult {
  success: boolean;
  output: string;
  error?: string;
}

export function textToHex(input: string): ConvertResult {
  const bytes = new TextEncoder().encode(input);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
    .join(" ");
  return { success: true, output: hex };
}

export function hexToText(input: string): ConvertResult {
  const cleaned = input.replace(/[^0-9a-fA-F]/g, "");
  if (!cleaned) return { success: false, output: "", error: "No hexadecimal digits found in input" };
  if (cleaned.length % 2 !== 0) {
    return {
      success: false,
      output: "",
      error: `Odd number of hex digits (${cleaned.length}) — expected an even count`,
    };
  }
  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < cleaned.length; i += 2) {
    bytes[i / 2] = parseInt(cleaned.slice(i, i + 2), 16);
  }
  try {
    return { success: true, output: new TextDecoder("utf-8").decode(bytes) };
  } catch {
    return { success: false, output: "", error: "Decoded bytes are not valid UTF-8 text" };
  }
}