export interface DateFormatOption {
  id: string;
  label: string;
}

export const DATE_FORMATS: DateFormatOption[] = [
  { id: "iso", label: "ISO 8601" },
  { id: "rfc2822", label: "RFC 2822" },
  { id: "utc", label: "UTC String" },
  { id: "unix-s", label: "Unix Seconds" },
  { id: "unix-ms", label: "Unix Milliseconds" },
  { id: "date-only", label: "Date Only" },
  { id: "time-only", label: "Time Only" },
  { id: "long", label: "Long Date & Time" },
  { id: "short", label: "Short Date & Time" },
  { id: "custom", label: "Custom YYYY-MM-DD HH:mm" },
];

export const LOCALES = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "de", label: "Deutsch (German)" },
  { value: "fr", label: "Français (French)" },
  { value: "ja", label: "日本語 (Japanese)" },
  { value: "in", label: "English (India)" },
];

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

export function customFormat(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function formatDateValue(date: Date, formatId: string, locale: string): string {
  switch (formatId) {
    case "iso":
      return date.toISOString();
    case "rfc2822":
      return date.toUTCString();
    case "utc":
      return date.toLocaleString(locale, { timeZone: "UTC" });
    case "unix-s":
      return String(Math.floor(date.getTime() / 1000));
    case "unix-ms":
      return String(date.getTime());
    case "date-only":
      return date.toLocaleDateString(locale, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    case "time-only":
      return date.toLocaleTimeString(locale, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    case "long":
      return date.toLocaleString(locale, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
      });
    case "short":
      return date.toLocaleString(locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    case "custom":
      return customFormat(date);
    default:
      return date.toISOString();
  }
}

export function dateToLocalInputValue(date: Date): string {
  const p = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}T${p(
    date.getHours()
  )}:${p(date.getMinutes())}`;
}