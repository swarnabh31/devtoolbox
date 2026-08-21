export type NanoidAlphabet = "urlSafe" | "numeric" | "hex" | "custom";

export const ALPHABETS: Record<Exclude<NanoidAlphabet, "custom">, string> = {
  urlSafe: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",
  numeric: "0123456789",
  hex: "0123456789abcdef",
};

export interface NanoidOptions {
  count: number;
  length: number;
  alphabet: NanoidAlphabet;
  customAlphabet: string;
  uppercase: boolean;
}

function randomBytes(count: number): Uint8Array {
  const bytes = new Uint8Array(count);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < count; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return bytes;
}

function generateOne(length: number, alphabet: string): string {
  const len = Math.max(1, Math.min(256, Math.floor(length)));
  let mask = 1;
  while (mask < alphabet.length) mask = (mask << 1) | 1;
  const step = Math.ceil((1.6 * mask * len) / alphabet.length);
  let bytes = randomBytes(step);
  let id = "";
  let i = 0;
  while (id.length < len) {
    if (i >= bytes.length) {
      bytes = randomBytes(step);
      i = 0;
    }
    const idx = bytes[i++] & mask;
    if (idx < alphabet.length) id += alphabet[idx];
  }
  return id;
}

export function generateNanoids(opts: NanoidOptions): string[] {
  const alphabet =
    opts.alphabet === "custom" ? opts.customAlphabet : ALPHABETS[opts.alphabet];
  if (!alphabet || alphabet.length === 0) return [];

  const count = Math.max(1, Math.min(500, Math.floor(opts.count)));
  const list: string[] = [];
  for (let c = 0; c < count; c++) {
    let id = generateOne(opts.length, alphabet);
    if (opts.uppercase) id = id.toUpperCase();
    list.push(id);
  }
  return list;
}