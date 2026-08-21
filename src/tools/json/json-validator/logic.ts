export interface JsonValidationResult {
  success: boolean;
  pretty: string;
  error?: string;
  line?: number;
  column?: number;
}

function extractErrorPosition(message: string): number | null {
  const match = /position\s+(\d+)/i.exec(message);
  return match ? parseInt(match[1], 10) : null;
}

export function positionToLineColumn(text: string, pos: number): { line: number; column: number } {
  const safe = Math.max(0, Math.min(pos, text.length));
  let line = 1;
  let lineStart = 0;
  for (let i = 0; i < safe; i++) {
    if (text[i] === "\n") {
      line++;
      lineStart = i + 1;
    }
  }
  return { line, column: safe - lineStart + 1 };
}

export function validateJson(input: string): JsonValidationResult {
  if (!input.trim()) return { success: false, pretty: "", error: "Input JSON is empty" };
  try {
    const parsed = JSON.parse(input);
    return { success: true, pretty: JSON.stringify(parsed, null, 2) };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Invalid JSON";
    const pos = extractErrorPosition(message);
    if (pos !== null) {
      const { line, column } = positionToLineColumn(input, pos);
      return { success: false, pretty: "", error: message, line, column };
    }
    return { success: false, pretty: "", error: message };
  }
}
