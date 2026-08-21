export interface ConvertResult {
  success: boolean;
  output: string;
  error?: string;
}

export function textToBinary(input: string): ConvertResult {
  const bytes: string[] = [];
  for (let i = 0; i < input.length; i++) {
    bytes.push(input.charCodeAt(i).toString(2).padStart(8, "0"));
  }
  return { success: true, output: bytes.join(" ") };
}

export function binaryToText(input: string): ConvertResult {
  const bits = input.replace(/[\s_]+/g, "");
  if (!bits) return { success: false, output: "", error: "No binary digits found in input" };
  if (!/^[01]+$/.test(bits)) {
    return { success: false, output: "", error: "Input contains characters other than 0 and 1" };
  }
  if (bits.length % 8 !== 0) {
    return { success: false, output: "", error: `Binary length (${bits.length}) is not a multiple of 8` };
  }
  let out = "";
  for (let i = 0; i < bits.length; i += 8) {
    out += String.fromCharCode(parseInt(bits.slice(i, i + 8), 2));
  }
  return { success: true, output: out };
}