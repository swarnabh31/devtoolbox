export type RadiusUnit = "px" | "%";

export interface RadiusParams {
  topLeft: number;
  topRight: number;
  bottomRight: number;
  bottomLeft: number;
  unit: RadiusUnit;
}

export function buildBorderRadius(p: RadiusParams): string {
  return `${p.topLeft}${p.unit} ${p.topRight}${p.unit} ${p.bottomRight}${p.unit} ${p.bottomLeft}${p.unit}`;
}

export function randomBlobCorners(): Pick<RadiusParams, "topLeft" | "topRight" | "bottomRight" | "bottomLeft"> {
  const rand = () => Math.round(30 + Math.random() * 40);
  return { topLeft: rand(), topRight: rand(), bottomRight: rand(), bottomLeft: rand() };
}

export const DEFAULT_PARAMS: RadiusParams = {
  topLeft: 24,
  topRight: 24,
  bottomRight: 24,
  bottomLeft: 24,
  unit: "px",
};