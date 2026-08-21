import { load } from "js-yaml";

export interface ConvertResult {
  success: boolean;
  output: string;
  error?: string;
}

export function yamlToJson(input: string): ConvertResult {
  if (!input.trim()) return { success: false, output: "", error: "Input YAML is empty" };
  try {
    const doc = load(input);
    return { success: true, output: JSON.stringify(doc, null, 2) };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Unable to parse YAML — check indentation and syntax";
    const line = extractLine(message);
    return {
      success: false,
      output: "",
      error: line !== null ? `Line ${line}: ${message}` : message,
    };
  }
}

function extractLine(message: string): number | null {
  const match = /line\s+(\d+)/i.exec(message);
  return match ? parseInt(match[1], 10) : null;
}