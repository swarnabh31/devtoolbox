export type Alignment = "left" | "center" | "right";

export function escapeCell(cell: string): string {
  return cell.replace(/\|/g, "\\|").replace(/\n/g, " ").trim();
}

export function resizeCells(cells: string[][], rows: number, cols: number): string[][] {
  const next: string[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: string[] = [];
    for (let c = 0; c < cols; c++) {
      row.push(cells[r]?.[c] ?? "");
    }
    next.push(row);
  }
  return next;
}

export function buildMarkdownTable(
  data: string[][],
  align: Alignment,
  includeHeader: boolean
): string {
  if (data.length === 0 || data[0].length === 0) return "";
  const cols = Math.max(...data.map((r) => r.length), 0);
  if (cols === 0) return "";

  const norm = data.map((r) => {
    const cells = [...r];
    while (cells.length < cols) cells.push("");
    return cells;
  });

  const render = (r: string[]) => `| ${r.map((c) => escapeCell(c) || " ").join(" | ")} |`;
  const sepPart = align === "left" ? ":---" : align === "center" ? ":---:" : "---:";
  const sep = `| ${Array(cols).fill(sepPart).join(" | ")} |`;

  if (!includeHeader) {
    const blank = `| ${Array(cols).fill(" ").join(" | ")} |`;
    return [blank, sep, ...norm.map(render)].join("\n");
  }
  return [render(norm[0]), sep, ...norm.slice(1).map(render)].join("\n");
}

export const DEFAULT_CELLS: string[][] = [
  ["Product", "Price", "Stock"],
  ["T-shirt", "$19.99", "120"],
  ["Mug", "$9.99", "88"],
  ["Sticker", "$2.50", "340"],
];