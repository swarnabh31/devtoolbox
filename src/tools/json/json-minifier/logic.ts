export interface JsonTransformResult {
  success: boolean;
  output: string;
  inputBytes: number;
  outputBytes: number;
  error?: string;
}

export function transformJson(input: string, indent: number): JsonTransformResult {
  if (!input.trim()) return { success: false, output: "", inputBytes: 0, outputBytes: 0, error: "Input JSON is empty" };
  try {
    const parsed = JSON.parse(input);
    const output = indent === 0 ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent);
    return {
      success: true,
      output,
      inputBytes: new Blob([input]).size,
      outputBytes: new Blob([output]).size,
    };
  } catch (e) {
    return {
      success: false,
      output: "",
      inputBytes: 0,
      outputBytes: 0,
      error: e instanceof Error ? e.message : "Invalid JSON format",
    };
  }
}