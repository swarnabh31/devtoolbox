export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.<>?";
const AMBIGUOUS = "Il1O0o";

const cryptoObj = typeof crypto !== "undefined" ? crypto : undefined;

function randomIndex(max: number): number {
  if (cryptoObj && cryptoObj.getRandomValues) {
    const arr = new Uint32Array(1);
    cryptoObj.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

export function generatePassword(opts: PasswordOptions): string {
  const pools: string[] = [];
  if (opts.uppercase) pools.push(UPPER);
  if (opts.lowercase) pools.push(LOWER);
  if (opts.numbers) pools.push(NUMBERS);
  if (opts.symbols) pools.push(SYMBOLS);

  if (pools.length === 0) return "";

  let all = pools.join("");
  if (opts.excludeAmbiguous) all = all.split("").filter((c) => !AMBIGUOUS.includes(c)).join("");

  const result: string[] = [];
  for (let i = 0; i < opts.length; i++) {
    result.push(all[randomIndex(all.length)]);
  }
  return result.join("");
}

export function estimateEntropy(password: string): { bits: number; grade: string } {
  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 33;

  const bits = password.length * Math.log2(poolSize || 1);
  const grade =
    bits >= 100 ? "Excellent" : bits >= 70 ? "Strong" : bits >= 45 ? "Good" : bits >= 25 ? "Weak" : "Very Weak";
  return { bits: Math.round(bits), grade };
}