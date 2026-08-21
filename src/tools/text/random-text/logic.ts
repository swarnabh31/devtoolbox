export type RandomType = "words" | "alphanumeric" | "hex" | "numeric" | "custom";

export interface RandomTextOptions {
  type: RandomType;
  length: number;
  count: number;
  customCharset: string;
}

const WORD_BANK = [
  "alpha", "bravo", "charlie", "delta", "echo", "foxtrot", "golf", "hotel",
  "india", "juliet", "kilo", "lima", "mike", "november", "oscar", "papa",
  "quebec", "romeo", "sierra", "tango", "uniform", "victor", "whiskey",
  "xray", "yankee", "zulu", "apple", "river", "forest", "silver", "cloud",
  "mountain", "bridge", "lantern", "falcon", "ember", "orbit", "pixel",
];

const ALPHA_NUM = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const HEX = "0123456789abcdef";
const NUMERIC = "0123456789";

const cryptoObj = typeof crypto !== "undefined" ? crypto : undefined;

function randomInt(max: number): number {
  if (cryptoObj && cryptoObj.getRandomValues) {
    const arr = new Uint32Array(1);
    cryptoObj.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function randomString(charset: string, length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += charset[randomInt(charset.length)];
  }
  return out;
}

export function generateRandomText(opts: RandomTextOptions): string {
  const count = Math.max(0, Math.floor(opts.count));
  const length = Math.max(1, Math.floor(opts.length));
  const lines: string[] = [];

  for (let i = 0; i < count; i++) {
    if (opts.type === "words") {
      const words: string[] = [];
      for (let w = 0; w < length; w++) {
        words.push(WORD_BANK[randomInt(WORD_BANK.length)]);
      }
      lines.push(words.join(" "));
    } else if (opts.type === "alphanumeric") {
      lines.push(randomString(ALPHA_NUM, length));
    } else if (opts.type === "hex") {
      lines.push(randomString(HEX, length));
    } else if (opts.type === "numeric") {
      lines.push(randomString(NUMERIC, length));
    } else {
      const charset = opts.customCharset || ALPHA_NUM;
      lines.push(randomString(charset, length));
    }
  }

  return lines.join("\n");
}