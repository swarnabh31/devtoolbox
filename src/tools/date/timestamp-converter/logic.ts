export interface TimestampResult {
  valid: boolean;
  error?: string;
  seconds?: number;
  milliseconds?: number;
  iso?: string;
  utc?: string;
  local?: string;
  relative?: string;
}

function toDate(input: string): Date | null {
  const trimmed = input.trim();

  if (/^\d{1,16}$/.test(trimmed)) {
    let ms = Number(trimmed);
    if (ms < 1e12) ms *= 1000;
    const d = new Date(ms);
    return isNaN(d.getTime()) ? null : d;
  }

  const d = new Date(trimmed);
  return isNaN(d.getTime()) ? null : d;
}

function relative(date: Date): string {
  const diff = Date.now() - date.getTime();
  const abs = Math.abs(diff);
  const mins = Math.floor(abs / 60000);
  const hrs = Math.floor(abs / 3600000);
  const days = Math.floor(abs / 86400000);
  const suffix = diff >= 0 ? "ago" : "from now";
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ${suffix}`;
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? "" : "s"} ${suffix}`;
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ${suffix}`;
  return date.toLocaleDateString();
}

export function convertTimestamp(input: string): TimestampResult {
  const date = toDate(input);
  if (!date) {
    return { valid: false, error: "Enter a valid Unix timestamp (seconds or ms) or a parseable date string." };
  }
  return {
    valid: true,
    seconds: Math.floor(date.getTime() / 1000),
    milliseconds: date.getTime(),
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: date.toLocaleString(),
    relative: relative(date),
  };
}

export const NOW_TIMESTAMP = Math.floor(Date.now() / 1000).toString();