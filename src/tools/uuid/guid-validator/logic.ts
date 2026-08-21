export interface GuidSegment {
  label: string;
  hex: string;
  bytes: number;
}

export interface GuidBreakdown {
  raw: string;
  version: string;
  variant: string;
  segments: GuidSegment[];
}

export interface GuidValidationResult {
  valid: boolean;
  reasons: string[];
  version: string;
  variant: string;
  breakdown: GuidBreakdown | null;
}

export interface GuidBulkItem {
  input: string;
  valid: boolean;
  reason: string;
}

export interface GuidBulkResult {
  items: GuidBulkItem[];
  validCount: number;
  invalidCount: number;
}

const SHAPE = /^([0-9a-fA-F]{8})-([0-9a-fA-F]{4})-([0-9a-fA-F]{4})-([0-9a-fA-F]{4})-([0-9a-fA-F]{12})$/;
const NIL = "00000000-0000-0000-0000-000000000000";

function versionName(v: number): string {
  switch (v) {
    case 0:
      return "nil";
    case 1:
      return "v1 (time-based)";
    case 2:
      return "v2 (DCE security)";
    case 3:
      return "v3 (name-based MD5)";
    case 4:
      return "v4 (random)";
    case 5:
      return "v5 (name-based SHA-1)";
    default:
      return `unknown (v${v})`;
  }
}

function variantName(first: string): string {
  const code = parseInt(first, 16);
  if (code >= 0x8 && code <= 0xb) return "RFC 4122";
  if (code >= 0xc && code <= 0xd) return "Microsoft";
  if (code >= 0xe && code <= 0xf) return "Reserved (future use)";
  return "NCS Reserved";
}

export function validateGuid(input: string): GuidValidationResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return { valid: false, reasons: ["Empty input"], version: "unknown", variant: "n/a", breakdown: null };
  }

  if (trimmed === NIL || trimmed === NIL.toUpperCase()) {
    return { valid: true, reasons: ["Nil UUID (all zeros)"], version: "nil", variant: "n/a", breakdown: null };
  }

  const match = SHAPE.exec(trimmed);
  if (!match) {
    return {
      valid: false,
      reasons: ["Does not match the 8-4-4-4-12 hex format (XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX)"],
      version: "unknown",
      variant: "n/a",
      breakdown: null,
    };
  }

  const versionHex = trimmed[14];
  const variantHex = trimmed[19];
  const versionNum = parseInt(versionHex, 16);
  const variantCode = parseInt(variantHex, 16);

  const reasons: string[] = [];
  let valid = true;

  if (versionNum < 1 || versionNum > 5) {
    valid = false;
    reasons.push(`Invalid version nibble "${versionHex}" (must be 1-5, or all-zeros for nil).`);
  } else {
    reasons.push(`Version nibble "${versionHex}" maps to ${versionName(versionNum)}.`);
  }

  if (!(variantCode >= 0x8 && variantCode <= 0xb)) {
    valid = false;
    reasons.push(`Invalid variant nibble "${variantHex}" (must be 8-b for RFC 4122).`);
  } else {
    reasons.push(`Variant nibble "${variantHex}" is ${variantName(variantHex)}.`);
  }

  if (valid) reasons.push("Format and bit layout comply with RFC 4122.");

  return {
    valid,
    reasons,
    version: versionName(versionNum),
    variant: variantName(variantHex),
    breakdown: {
      raw: trimmed,
      version: versionName(versionNum),
      variant: variantName(variantHex),
      segments: [
        { label: "time_low", hex: match[1], bytes: 4 },
        { label: "time_mid", hex: match[2], bytes: 2 },
        { label: "time_hi & version", hex: match[3], bytes: 2 },
        { label: "clock_seq & variant", hex: match[4], bytes: 2 },
        { label: "node", hex: match[5], bytes: 6 },
      ],
    },
  };
}

export function validateBulkGuids(input: string): GuidBulkResult {
  const lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const items: GuidBulkItem[] = lines.map((line) => {
    const res = validateGuid(line);
    return {
      input: line,
      valid: res.valid,
      reason: res.reasons.join(" "),
    };
  });

  return {
    items,
    validCount: items.filter((i) => i.valid).length,
    invalidCount: items.filter((i) => !i.valid).length,
  };
}