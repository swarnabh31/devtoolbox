export interface FormatJsonResult {
  success: boolean;
  output: string;
  error?: string;
  errorLine?: number;
}

export function formatJson(input: string, indent: number = 2): FormatJsonResult {
  if (!input.trim()) return { success: false, output: "", error: "Input JSON is empty" };
  try {
    const parsed = JSON.parse(input);
    return { success: true, output: JSON.stringify(parsed, null, indent) };
  } catch (e) {
    const errMessage = e instanceof Error ? e.message : "Invalid JSON format";
    return { success: false, output: "", error: errMessage };
  }
}

export function minifyJson(input: string): FormatJsonResult {
  if (!input.trim()) return { success: false, output: "", error: "Input JSON is empty" };
  try {
    const parsed = JSON.parse(input);
    return { success: true, output: JSON.stringify(parsed) };
  } catch (e) {
    return { success: false, output: "", error: e instanceof Error ? e.message : "Invalid JSON format" };
  }
}
