export type JsonType = "object" | "array" | "string" | "number" | "boolean" | "null";

export interface ParseResult {
  success: boolean;
  data?: unknown;
  error?: string;
}

export function parseJson(input: string): ParseResult {
  if (!input.trim()) return { success: false, error: "Input JSON is empty" };
  try {
    return { success: true, data: JSON.parse(input) };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Invalid JSON" };
  }
}

export function typeOf(value: unknown): JsonType {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  switch (typeof value) {
    case "object":
      return "object";
    case "string":
      return "string";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    default:
      return "null";
  }
}

export function typeColor(type: JsonType): string {
  switch (type) {
    case "object":
      return "text-amber-600 dark:text-amber-400";
    case "array":
      return "text-blue-600 dark:text-blue-400";
    case "string":
      return "text-emerald-600 dark:text-emerald-400";
    case "number":
      return "text-purple-600 dark:text-purple-400";
    case "boolean":
      return "text-rose-600 dark:text-rose-400";
    case "null":
      return "text-neutral-500 dark:text-neutral-400";
  }
}

export function stringifyNode(value: unknown): string {
  if (value === null) return "null";
  if (value === undefined) return "undefined";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

export function previewNode(value: unknown): string {
  if (Array.isArray(value)) return `[ ${value.length} ${value.length === 1 ? "item" : "items"} ]`;
  if (value !== null && typeof value === "object") {
    const keys = Object.keys(value as Record<string, unknown>);
    return `{ ${keys.length} ${keys.length === 1 ? "key" : "keys"} }`;
  }
  if (typeof value === "string") return `"${value}"`;
  return String(value);
}