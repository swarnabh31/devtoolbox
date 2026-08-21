export interface PasswordCheck {
  id: string;
  label: string;
  met: boolean;
  detail: string;
}

export interface CrackTimes {
  md5: string;
  sha1: string;
  bcrypt: string;
}

export interface StrengthAnalysis {
  length: number;
  poolSize: number;
  charClasses: number;
  entropyBits: number;
  score: number;
  grade: string;
  gradeColor: string;
  crackTimes: CrackTimes;
  checks: PasswordCheck[];
  tips: string[];
  commonPassword: boolean;
}

const COMMON_PASSWORDS = new Set([
  "password", "password1", "password123", "123456", "12345678", "123456789",
  "1234567890", "qwerty", "qwerty123", "qwertyuiop", "abc123", "letmein",
  "welcome", "admin", "admin123", "iloveyou", "monkey", "dragon", "111111",
  "123123", "sunshine", "princess", "football", "passw0rd", "shadow", "master",
  "654321", "1qaz2wsx", "000000", "trustno1", "superman", "batman", "baseball",
  "whatever", "access", "hello", "killer", "charlie", "secret", "qazwsx",
  "asdfgh", "zxcvbn", "zaq12wsx", "p@ssw0rd", "admin1234", "letmein1",
]);

const RATES_PER_SECOND = { md5: 9e10, sha1: 5.7e10, bcrypt: 1.4e4 };

function poolSizeFor(pw: string): number {
  let size = 0;
  if (/[a-z]/.test(pw)) size += 26;
  if (/[A-Z]/.test(pw)) size += 26;
  if (/[0-9]/.test(pw)) size += 10;
  if (/[^A-Za-z0-9]/.test(pw)) size += 33;
  return size;
}

function formatSeconds(seconds: number): string {
  if (!isFinite(seconds) || seconds <= 0) return "instant";
  if (seconds < 1) return "less than a second";
  const units: [string, number][] = [
    ["century", 60 * 60 * 24 * 365 * 100],
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
    ["second", 1],
  ];
  for (const [unit, size] of units) {
    if (seconds >= size) {
      const v = seconds / size;
      if (v >= 1e9) {
        const exp = Math.floor(Math.log10(v));
        const mant = v / 10 ** exp;
        return `${mant.toFixed(1)}×10^${exp} ${unit}s`;
      }
      const num = v >= 100 ? Math.round(v).toLocaleString() : v < 10 ? v.toFixed(1) : String(Math.round(v));
      return `${num} ${unit}${v >= 2 ? "s" : ""}`;
    }
  }
  return "less than a second";
}

function crackTime(entropyBits: number, rate: number): string {
  const guesses = 2 ** Math.min(entropyBits, 200) / 2;
  return formatSeconds(guesses / rate);
}

function hasSequential(pw: string): boolean {
  const lower = pw.toLowerCase();
  for (let i = 0; i < lower.length - 2; i++) {
    const a = lower.charCodeAt(i);
    const b = lower.charCodeAt(i + 1);
    const c = lower.charCodeAt(i + 2);
    if (b === a + 1 && c === b + 1) return true;
    if (b === a - 1 && c === b - 1) return true;
  }
  if (/(.)\1\1/.test(pw)) return true;
  const keyboardRows = [
    "qwerty", "qwertyuiop", "asdf", "asdfghjkl", "zxcv", "zxcvbnm",
    "123456", "0123456789", "qazwsx", "zaq12wsx",
  ];
  return keyboardRows.some((row) => lower.includes(row));
}

export function analyzePassword(password: string): StrengthAnalysis {
  const length = password.length;
  const poolSize = poolSizeFor(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const charClasses = [hasUpper, hasLower, hasDigit, hasSymbol].filter(Boolean).length;
  const entropyBits =
    length > 0 && poolSize > 0 ? length * Math.log2(poolSize) : 0;
  const commonPassword = COMMON_PASSWORDS.has(password.toLowerCase());
  const sequential = hasSequential(password);

  const checks: PasswordCheck[] = [
    { id: "length12", label: "At least 12 characters", met: length >= 12, detail: `${length} chars` },
    { id: "length8", label: "At least 8 characters", met: length >= 8, detail: `${length} chars` },
    { id: "upper", label: "Uppercase letter (A-Z)", met: hasUpper, detail: hasUpper ? "present" : "missing" },
    { id: "lower", label: "Lowercase letter (a-z)", met: hasLower, detail: hasLower ? "present" : "missing" },
    { id: "digit", label: "Digit (0-9)", met: hasDigit, detail: hasDigit ? "present" : "missing" },
    { id: "symbol", label: "Symbol (!@#…)", met: hasSymbol, detail: hasSymbol ? "present" : "missing" },
    { id: "common", label: "Not a commonly used password", met: !commonPassword, detail: commonPassword ? "matches a known weak password" : "ok" },
    { id: "pattern", label: "No obvious sequences or repeats", met: !sequential, detail: sequential ? "sequences / repeats found" : "ok" },
  ];

  let score = Math.round(Math.min(100, (entropyBits / 90) * 100));
  if (commonPassword) score = Math.min(score, 5);
  if (length < 8) score = Math.min(score, 20);
  else if (length < 12) score = Math.min(score, 55);
  if (length === 0) score = 0;
  score = Math.max(0, Math.min(100, score));

  const grade =
    length === 0
      ? "—"
      : score >= 80
        ? "Strong"
        : score >= 60
          ? "Good"
          : score >= 40
            ? "Fair"
            : score >= 20
              ? "Weak"
              : "Very Weak";
  const gradeColor =
    grade === "Strong"
      ? "text-emerald-600 dark:text-emerald-400"
      : grade === "Good"
        ? "text-green-600 dark:text-green-400"
        : grade === "Fair"
          ? "text-blue-600 dark:text-blue-400"
          : grade === "Weak"
            ? "text-amber-600 dark:text-amber-400"
            : "text-red-600 dark:text-red-400";

  const tips: string[] = [];
  if (length > 0 && length < 12) tips.push(`Increase the length to at least 12 characters (currently ${length}).`);
  if (length > 0 && !hasUpper) tips.push("Add at least one uppercase letter.");
  if (length > 0 && !hasLower) tips.push("Add at least one lowercase letter.");
  if (length > 0 && !hasDigit) tips.push("Add at least one digit.");
  if (length > 0 && !hasSymbol) tips.push("Add at least one special symbol.");
  if (commonPassword) tips.push("This is an extremely common password — pick something unique.");
  if (sequential) tips.push("Avoid sequences (1234, qwerty, abc) and repeated characters.");
  if (length > 0 && poolSize === 1) tips.push("Using a single character type severely weakens the password.");
  if (length > 0 && tips.length === 0)
    tips.push("Great — this password clears the core checks. Consider a passphrase for extra entropy.");

  const crackTimes: CrackTimes = {
    md5: crackTime(entropyBits, RATES_PER_SECOND.md5),
    sha1: crackTime(entropyBits, RATES_PER_SECOND.sha1),
    bcrypt: crackTime(entropyBits, RATES_PER_SECOND.bcrypt),
  };

  return {
    length,
    poolSize,
    charClasses,
    entropyBits: Math.round(entropyBits),
    score,
    grade,
    gradeColor,
    crackTimes,
    checks,
    tips,
    commonPassword,
  };
}