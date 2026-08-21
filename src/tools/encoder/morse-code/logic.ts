export interface MorseResult {
  success: boolean;
  output: string;
  unknown: string[];
  error?: string;
}

export const MORSE_TABLE: Record<string, string> = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
  ".": ".-.-.-",
  ",": "--..--",
  "?": "..--..",
  "!": "-.-.--",
  "'": ".----.",
  '"': ".-..-.",
  "/": "-..-.",
  "(": "-.--.",
  ")": "-.--.-",
  "&": ".-...",
  ":": "---...",
  ";": "-.-.-.",
  "=": "-...-",
  "+": ".-.-.",
  "-": "-....-",
  "@": ".--.-.",
};

export const MORSE_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_TABLE).map(([char, code]) => [code, char])
);

export function morseEncode(input: string): MorseResult {
  const unknown: string[] = [];
  const words = input.toUpperCase().split(/\s+/);
  const encoded = words
    .map((word) =>
      word
        .split("")
        .map((ch) => {
          const code = MORSE_TABLE[ch];
          if (code) return code;
          if (ch.trim()) unknown.push(ch);
          return "";
        })
        .filter(Boolean)
        .join(" ")
    )
    .filter((w) => w.length > 0)
    .join(" / ");
  return { success: true, output: encoded, unknown };
}

export function morseDecode(input: string): MorseResult {
  const unknown: string[] = [];
  const words = input.trim().split(/\s*\/\s*/);
  const decoded = words
    .map((word) =>
      word
        .split(/\s+/)
        .map((code) => {
          if (!code) return "";
          const ch = MORSE_REVERSE[code];
          if (ch !== undefined) return ch;
          unknown.push(code);
          return "?";
        })
        .join("")
    )
    .join(" ");
  return { success: true, output: decoded, unknown };
}