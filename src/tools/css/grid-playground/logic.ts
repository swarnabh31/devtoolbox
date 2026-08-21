export type AutoFlow = "row" | "column" | "row dense" | "column dense";

export interface GridParams {
  columns: number;
  rows: number;
  gap: number;
  autoFlow: AutoFlow;
}

export function buildGridCss(p: GridParams): string {
  return `display: grid;
grid-template-columns: repeat(${p.columns}, 1fr);
grid-template-rows: repeat(${p.rows}, 1fr);
gap: ${p.gap}px;
grid-auto-flow: ${p.autoFlow};`;
}

export const DEFAULT_PARAMS: GridParams = {
  columns: 4,
  rows: 3,
  gap: 8,
  autoFlow: "row",
};

export function cellColor(index: number): string {
  const palette = ["#0ea5e9", "#6366f1", "#8b5cf6", "#d946ef", "#f43f5e", "#f59e0b", "#10b981", "#14b8a6"];
  return palette[index % palette.length];
}