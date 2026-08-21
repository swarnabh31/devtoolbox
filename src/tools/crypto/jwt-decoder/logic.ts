export interface JwtClaim {
  key: string;
  value: string;
  humanized?: string;
}

export interface JwtDecodeResult {
  ok: boolean;
  error?: string;
  header?: string;
  payload?: string;
  claims: JwtClaim[];
  signaturePresent: boolean;
  algorithm?: string;
  type?: string;
}

function base64UrlToBytes(segment: string): Uint8Array {
  let b64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4 !== 0) b64 += "=";
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function decodeSegment(segment: string): string {
  const bytes = base64UrlToBytes(segment);
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function humanizeDelta(ms: number): string {
  const abs = Math.abs(ms);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const month = 30 * day;
  const year = 365 * day;
  const round = (n: number, unit: string) => `${n} ${unit}${n >= 2 ? "s" : ""}`;
  if (abs >= year) return round(Math.round(abs / year), "year");
  if (abs >= month) return round(Math.round(abs / month), "month");
  if (abs >= day) return round(Math.round(abs / day), "day");
  if (abs >= hour) return round(Math.round(abs / hour), "hour");
  if (abs >= minute) return round(Math.round(abs / minute), "minute");
  return round(Math.round(abs / 1000), "second");
}

function humanizeTimestamp(value: number): string {
  const ms = value > 1e12 ? value : value * 1000;
  const date = new Date(ms);
  const absolute = date.toLocaleString();
  const diff = ms - Date.now();
  const relative = diff >= 0 ? `in ${humanizeDelta(diff)}` : `${humanizeDelta(diff)} ago`;
  return `${relative} · ${absolute}`;
}

export function decodeJwt(token: string): JwtDecodeResult {
  if (!token.trim()) {
    return { ok: true, claims: [], signaturePresent: false };
  }

  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    return {
      ok: false,
      error:
        "Malformed JWT: expected 3 dot-separated segments (header.payload.signature).",
      claims: [],
      signaturePresent: false,
    };
  }

  const [headerSeg, payloadSeg, signatureSeg] = parts;
  const signaturePresent = signatureSeg.length > 0;

  let header: Record<string, unknown>;
  let payload: Record<string, unknown>;

  try {
    header = JSON.parse(decodeSegment(headerSeg));
    if (typeof header !== "object" || header === null || Array.isArray(header)) {
      throw new Error("header not a JSON object");
    }
  } catch {
    return {
      ok: false,
      error: "Unable to decode header segment: invalid Base64URL or JSON.",
      claims: [],
      signaturePresent,
    };
  }

  try {
    payload = JSON.parse(decodeSegment(payloadSeg));
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
      throw new Error("payload not a JSON object");
    }
  } catch {
    return {
      ok: false,
      error: "Unable to decode payload segment: invalid Base64URL or JSON.",
      claims: [],
      signaturePresent,
    };
  }

  const claims: JwtClaim[] = Object.entries(payload).map(([key, val]) => {
    const raw = typeof val === "string" ? val : JSON.stringify(val);
    if (["exp", "iat", "nbf"].includes(key) && typeof val === "number") {
      return { key, value: String(val), humanized: humanizeTimestamp(val) };
    }
    return { key, value: raw };
  });

  return {
    ok: true,
    header: JSON.stringify(header, null, 2),
    payload: JSON.stringify(payload, null, 2),
    claims,
    signaturePresent,
    algorithm: typeof header.alg === "string" ? header.alg : undefined,
    type: typeof header.typ === "string" ? header.typ : undefined,
  };
}