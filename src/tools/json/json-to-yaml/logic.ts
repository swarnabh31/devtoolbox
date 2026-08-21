import { dump } from "js-yaml";

export interface ConvertResult {
  success: boolean;
  output: string;
  error?: string;
}

export function jsonToYaml(input: string): ConvertResult {
  if (!input.trim()) return { success: false, output: "", error: "Input JSON is empty" };
  try {
    const parsed = JSON.parse(input);
    return { success: true, output: dump(parsed, { indent: 2, lineWidth: -1 }) };
  } catch (e) {
    return { success: false, output: "", error: e instanceof Error ? e.message : "Invalid JSON" };
  }
}