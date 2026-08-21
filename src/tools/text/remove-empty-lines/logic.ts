export interface RemoveEmptyResult {
  output: string;
  removed: number;
}

export function removeEmptyLines(input: string, removeWhitespaceOnly: boolean): RemoveEmptyResult {
  const lines = input.split(/\r?\n/);
  const kept: string[] = [];
  let removed = 0;

  for (const line of lines) {
    const isEmpty = removeWhitespaceOnly ? line.trim() === "" : line === "";
    if (isEmpty) removed++;
    else kept.push(line);
  }

  return { output: kept.join("\n"), removed };
}