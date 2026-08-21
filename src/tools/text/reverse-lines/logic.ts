export type ReverseMode = "order" | "words" | "chars";

export function reverseLines(input: string, mode: ReverseMode): string {
  const normalized = input.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalized.split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  switch (mode) {
    case "order":
      return [...lines].reverse().join("\n");
    case "words":
      return lines.map((l) => l.split(/\s+/).reverse().join(" ")).join("\n");
    case "chars":
      return lines.map((l) => [...l].reverse().join("")).join("\n");
    default:
      return input;
  }
}