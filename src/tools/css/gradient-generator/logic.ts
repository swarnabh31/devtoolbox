export type GradientType = "linear" | "radial" | "conic";

export interface ColorStop {
  id: number;
  color: string;
  position: number;
}

export interface GradientParams {
  type: GradientType;
  angle: number;
  stops: ColorStop[];
}

export function buildGradient(p: GradientParams): string {
  const stops = p.stops.map((s) => `${s.color} ${s.position}%`).join(", ");
  switch (p.type) {
    case "radial":
      return `radial-gradient(circle, ${stops})`;
    case "conic":
      return `conic-gradient(from ${p.angle}deg, ${stops})`;
    case "linear":
    default:
      return `linear-gradient(${p.angle}deg, ${stops})`;
  }
}

export function newStop(id: number): ColorStop {
  return { id, color: "#6366f1", position: 50 };
}

export const DEFAULT_STOPS: ColorStop[] = [
  { id: 1, color: "#3b82f6", position: 0 },
  { id: 2, color: "#a855f7", position: 50 },
  { id: 3, color: "#ec4899", position: 100 },
];

export const DEFAULT_PARAMS: GradientParams = {
  type: "linear",
  angle: 135,
  stops: DEFAULT_STOPS.map((s) => ({ ...s })),
};