export const BADGE_COLORS = [
  { value: "brightgreen", label: "brightgreen" },
  { value: "green", label: "green" },
  { value: "yellowgreen", label: "yellowgreen" },
  { value: "yellow", label: "yellow" },
  { value: "orange", label: "orange" },
  { value: "red", label: "red" },
  { value: "blue", label: "blue" },
  { value: "lightgrey", label: "lightgrey" },
  { value: "success", label: "success" },
  { value: "informational", label: "informational" },
  { value: "important", label: "important" },
  { value: "blueviolet", label: "blueviolet" },
  { value: "pink", label: "pink" },
];

export const BADGE_STYLES = [
  { value: "flat", label: "flat" },
  { value: "plastic", label: "plastic" },
  { value: "flat-square", label: "flat-square" },
  { value: "for-the-badge", label: "for-the-badge" },
  { value: "social", label: "social" },
];

export interface BadgeOptions {
  label: string;
  message: string;
  color: string;
  customColor: string;
  style: string;
  icon: string;
}

export function buildShieldUrl(o: BadgeOptions): string {
  const label = encodeURIComponent(o.label.trim() || "label");
  const message = encodeURIComponent(o.message.trim() || "message");
  const colorRaw = o.customColor.trim() || o.color;
  const color = encodeURIComponent(colorRaw || "blue");

  const params: string[] = [];
  if (o.style && o.style !== "flat") params.push(`style=${encodeURIComponent(o.style)}`);
  if (o.icon.trim()) params.push(`logo=${encodeURIComponent(o.icon.trim())}`);

  return `https://img.shields.io/badge/${label}-${message}-${color}${params.length ? `?${params.join("&")}` : ""}`;
}

export function buildMarkdown(o: BadgeOptions): string {
  const url = buildShieldUrl(o);
  return `![${o.label.trim() || "label"}](${url})`;
}