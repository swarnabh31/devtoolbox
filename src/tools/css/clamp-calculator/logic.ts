export interface ClampParams {
  minPx: number;
  prefPx: number;
  maxPx: number;
  minVw: number;
  maxVw: number;
  decimals: number;
}

export interface ClampResult {
  px: string;
  rem: string;
  vwPercent: number;
  interceptPx: number;
  explanation: string[];
  error?: string;
}

const REM_BASE = 16;

export function roundTo(value: number, decimals: number): number {
  const f = Math.pow(10, Math.max(0, decimals));
  return Math.round(value * f) / f;
}

export function computeClamp(p: ClampParams): ClampResult {
  if (!(p.minVw < p.maxVw)) {
    return { px: "", rem: "", vwPercent: 0, interceptPx: 0, explanation: [], error: "Min viewport must be smaller than max viewport." };
  }
  if (!(p.minPx <= p.maxPx)) {
    return { px: "", rem: "", vwPercent: 0, interceptPx: 0, explanation: [], error: "Min size must be less than or equal to max size." };
  }
  if (p.prefPx < Math.min(p.minPx, p.maxPx) || p.prefPx > Math.max(p.minPx, p.maxPx)) {
    return { px: "", rem: "", vwPercent: 0, interceptPx: 0, explanation: [], error: "Preferred size should sit between min and max for a smooth scale." };
  }

  const slope = (p.maxPx - p.minPx) / (p.maxVw - p.minVw);
  const vwPercent = slope * 100;
  const intercept = p.minPx - vwPercent * (p.minVw / 100);

  const d = Math.max(0, Math.min(4, p.decimals));
  const vwStr = `${roundTo(vwPercent, d)}vw`;
  const interceptStr = `${intercept >= 0 ? "+" : "-"}${roundTo(Math.abs(intercept), d)}px`;
  const pref = `calc(${vwStr} ${interceptStr})`;
  const px = `clamp(${p.minPx}px, ${pref}, ${p.maxPx}px)`;

  const remD = d + 1;
  const remPref = `calc(${roundTo(vwPercent / REM_BASE, remD)}vw ${intercept >= 0 ? "+" : "-"}${roundTo(Math.abs(intercept / REM_BASE), remD)}rem)`;
  const rem = `clamp(${roundTo(p.minPx / REM_BASE, remD)}rem, ${remPref}, ${roundTo(p.maxPx / REM_BASE, remD)}rem)`;

  const explanation = [
    `Minimum: ${p.minPx}px — the size below ${p.minVw}px viewports.`,
    `Preferred: ${vwStr} ${interceptStr} — grows ${roundTo(vwPercent, d)}vw per viewport, offset ${intercept >= 0 ? "plus" : "minus"} ${roundTo(Math.abs(intercept), d)}px.`,
    `Maximum: ${p.maxPx}px — caps the size above ${p.maxVw}px viewports.`,
    `Slope: ${roundTo(slope, d)} px per 1px of viewport width across the ${p.maxVw - p.minVw}px range.`,
  ];

  return { px, rem, vwPercent: roundTo(vwPercent, d), interceptPx: roundTo(intercept, d), explanation };
}

export const DEFAULT_PARAMS: ClampParams = {
  minPx: 16,
  prefPx: 24,
  maxPx: 36,
  minVw: 320,
  maxVw: 1280,
  decimals: 2,
};