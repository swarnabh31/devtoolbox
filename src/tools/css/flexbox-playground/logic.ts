export type FlexDirection = "row" | "row-reverse" | "column" | "column-reverse";
export type JustifyContent = "flex-start" | "flex-end" | "center" | "space-between" | "space-around" | "space-evenly";
export type AlignItems = "stretch" | "flex-start" | "flex-end" | "center" | "baseline";
export type FlexWrap = "nowrap" | "wrap" | "wrap-reverse";

export interface FlexParams {
  direction: FlexDirection;
  justify: JustifyContent;
  align: AlignItems;
  wrap: FlexWrap;
  gap: number;
}

export function buildFlexCss(p: FlexParams): string {
  return `display: flex;
flex-direction: ${p.direction};
justify-content: ${p.justify};
align-items: ${p.align};
flex-wrap: ${p.wrap};
gap: ${p.gap}px;`;
}

export const DEFAULT_PARAMS: FlexParams = {
  direction: "row",
  justify: "center",
  align: "center",
  wrap: "nowrap",
  gap: 12,
};