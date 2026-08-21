export interface ExifField {
  tag: string;
  name: string;
  value: string;
}

export interface ExifGps {
  lat: number;
  lon: number;
  latRef: string;
  lonRef: string;
  displayLat: string;
  displayLon: string;
}

export interface ExifParseResult {
  hasExif: boolean;
  fields: ExifField[];
  gps?: ExifGps;
  rawHex: string;
  error?: string;
}

const TYPE_BYTE = 1;
const TYPE_ASCII = 2;
const TYPE_SHORT = 3;
const TYPE_LONG = 4;
const TYPE_RATIONAL = 5;
const TYPE_UNDEFINED = 7;
const TYPE_SLONG = 9;
const TYPE_SRATIONAL = 10;

const TYPE_SIZES: Record<number, number> = {
  1: 1,
  2: 1,
  3: 2,
  4: 4,
  5: 8,
  7: 1,
  9: 4,
  10: 8,
};

const IFD0_TAGS: Record<number, string> = {
  0x0100: "Image Width",
  0x0101: "Image Height",
  0x010e: "Image Description",
  0x010f: "Camera Make",
  0x0110: "Camera Model",
  0x0112: "Orientation",
  0x011a: "X Resolution",
  0x011b: "Y Resolution",
  0x0128: "Resolution Unit",
  0x0131: "Software",
  0x0132: "Date / Time",
  0x013b: "Artist",
  0x8298: "Copyright",
  0x8769: "Exif IFD Pointer",
  0x8825: "GPS IFD Pointer",
};

const EXIF_TAGS: Record<number, string> = {
  0x829a: "Exposure Time",
  0x829d: "F Number",
  0x8822: "Exposure Program",
  0x8827: "ISO Speed",
  0x8830: "Exposure Bias",
  0x9000: "Exif Version",
  0x9003: "Date / Time Original",
  0x9004: "Date / Time Digitized",
  0x9201: "Shutter Speed",
  0x9202: "Aperture",
  0x9204: "Exposure Bias",
  0x9207: "Metering Mode",
  0x9208: "Light Source",
  0x9209: "Flash",
  0x920a: "Focal Length",
  0xa001: "Color Space",
  0xa002: "Pixel X Dimension",
  0xa003: "Pixel Y Dimension",
  0xa20e: "Focal Plane X Res",
  0xa20f: "Focal Plane Y Res",
  0xa401: "Custom Rendered",
  0xa402: "Exposure Mode",
  0xa403: "White Balance",
  0xa404: "Digital Zoom Ratio",
  0xa405: "Focal Length (35mm)",
  0xa406: "Scene Capture Type",
  0xa408: "Contrast",
  0xa409: "Saturation",
  0xa40a: "Sharpness",
  0xa420: "Image Unique ID",
  0xa430: "Camera Owner",
  0xa431: "Body Serial Number",
  0xa432: "Lens Specification",
  0xa433: "Lens Make",
  0xa434: "Lens Model",
};

const GPS_TAGS: Record<number, string> = {
  0x0000: "GPS Version",
  0x0001: "Latitude Reference",
  0x0002: "Latitude",
  0x0003: "Longitude Reference",
  0x0004: "Longitude",
  0x0005: "Altitude Reference",
  0x0006: "Altitude",
  0x0007: "GPS Time Stamp",
  0x0009: "GPS Status",
  0x000c: "Speed Reference",
  0x000d: "Speed",
  0x0011: "Image Direction",
  0x0012: "Map Datum",
  0x001d: "GPS Date Stamp",
};

const ORIENTATIONS: Record<number, string> = {
  1: "Horizontal (normal)",
  2: "Mirror horizontal",
  3: "Rotate 180°",
  4: "Mirror vertical",
  5: "Mirror horizontal + rotate 270°",
  6: "Rotate 90° CW",
  7: "Mirror horizontal + rotate 90°",
  8: "Rotate 270° CW",
};

function hexDump(bytes: Uint8Array, maxLen: number): string {
  const len = Math.min(bytes.length, maxLen);
  const lines: string[] = [];
  for (let i = 0; i < len; i += 16) {
    const row = Array.from(bytes.slice(i, i + 16))
      .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
      .join(" ");
    lines.push(`${i.toString(16).padStart(8, "0")}:  ${row}`);
  }
  return lines.join("\n");
}

function formatFractions(raw: string): string {
  return raw
    .split(", ")
    .map((part) => {
      const m = part.match(/^(-?\d+)\/(-?\d+)$/);
      if (!m) return part;
      const den = Number(m[2]);
      if (den === 0) return part;
      const val = Number(m[1]) / den;
      return val % 1 === 0
        ? String(Math.round(val))
        : Number(val.toFixed(3)).toString();
    })
    .join(", ");
}

function enrichField(field: ExifField): ExifField {
  if (field.name === "Orientation" && /^\d+$/.test(field.value)) {
    const n = Number(field.value);
    const desc = ORIENTATIONS[n];
    if (desc) return { ...field, value: `${field.value} — ${desc}` };
  }
  return field;
}

export async function parseExif(file: File): Promise<ExifParseResult> {
  const buffer = await file.arrayBuffer();
  const rawHex = hexDump(new Uint8Array(buffer), 512);
  const bytes = new Uint8Array(buffer);

  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return {
      hasExif: false,
      fields: [],
      rawHex,
      error: "Not a JPEG image — EXIF metadata lives in JPEG APP1 segments.",
    };
  }

  let app1: DataView | null = null;
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    if (marker === 0xd8 || marker === 0x01) {
      offset += 2;
      continue;
    }
    if (marker >= 0xd0 && marker <= 0xd7) {
      offset += 2;
      continue;
    }
    const segLen = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (marker === 0xe1 && segLen >= 8) {
      const payload = buffer.slice(offset + 4, offset + 2 + segLen);
      const pv = new Uint8Array(payload);
      if (
        pv[0] === 0x45 &&
        pv[1] === 0x78 &&
        pv[2] === 0x69 &&
        pv[3] === 0x66 &&
        pv[4] === 0x00 &&
        pv[5] === 0x00
      ) {
        app1 = new DataView(payload);
        break;
      }
    }
    offset += 2 + segLen;
    if (marker === 0xda) break;
  }

  if (!app1) {
    return {
      hasExif: false,
      fields: [],
      rawHex,
      error: "No EXIF data found in this image.",
    };
  }

  return parseTiff(app1, 6, rawHex);
}

function parseTiff(view: DataView, tiffStart: number, rawHex: string): ExifParseResult {
  const endian = String.fromCharCode(view.getUint8(tiffStart), view.getUint8(tiffStart + 1));
  if (endian !== "II" && endian !== "MM") {
    return { hasExif: false, fields: [], rawHex, error: "Unrecognized byte-order mark in TIFF header." };
  }
  const little = endian === "II";
  const u8 = (o: number) => view.getUint8(o);
  const u16 = (o: number) => view.getUint16(o, little);
  const u32 = (o: number) => view.getUint32(o, little);
  const s32 = (o: number) => view.getInt32(o, little);

  if (u16(tiffStart + 2) !== 0x002a) {
    return { hasExif: false, fields: [], rawHex, error: "Invalid TIFF header in EXIF data." };
  }

  const fields: ExifField[] = [];
  const visited = new Set<number>();
  let gps: ExifGps | undefined;

  const bytesToHex = (offset: number, length: number): string => {
    const out: string[] = [];
    for (let i = 0; i < length && offset + i < view.byteLength; i++) {
      out.push(u8(offset + i).toString(16).padStart(2, "0"));
    }
    return out.join(" ");
  };

  const readValue = (entryOffset: number, type: number, count: number): string => {
    const dataSize = TYPE_SIZES[type] ?? 1;
    const total = dataSize * count;
    let base = entryOffset + 8;
    if (total > 4) base = tiffStart + u32(entryOffset + 8);

    if (type === TYPE_ASCII) {
      let s = "";
      for (let i = 0; i < count; i++) {
        const c = u8(base + i);
        if (c === 0) break;
        s += String.fromCharCode(c);
      }
      return s;
    }

    const readOne = (o: number): string => {
      switch (type) {
        case TYPE_BYTE:
          return String(u8(o));
        case TYPE_SHORT:
          return String(u16(o));
        case TYPE_LONG:
          return String(u32(o));
        case TYPE_SLONG:
          return String(s32(o));
        case TYPE_RATIONAL:
          return `${u32(o)}/${u32(o + 4)}`;
        case TYPE_SRATIONAL:
          return `${s32(o)}/${s32(o + 4)}`;
        case TYPE_UNDEFINED:
          return bytesToHex(o, count);
        default:
          return "";
      }
    };

    if (count === 1 || total <= 4) return readOne(base);
    const parts: string[] = [];
    for (let i = 0; i < count; i++) parts.push(readOne(base + i * dataSize));
    return parts.join(", ");
  };

  const readAscii = (entryOffset: number, count: number): string => {
    const total = count;
    const base = total > 4 ? tiffStart + u32(entryOffset + 8) : entryOffset + 8;
    let s = "";
    for (let i = 0; i < count; i++) {
      const c = u8(base + i);
      if (c === 0) break;
      s += String.fromCharCode(c);
    }
    return s.trim();
  };

  const dmsToDec = (rationals: [number, number][]): number => {
    if (rationals.length < 3) return 0;
    const d = rationals[0][0] / (rationals[0][1] || 1);
    const m = rationals[1][0] / (rationals[1][1] || 1) / 60;
    const s = rationals[2][0] / (rationals[2][1] || 1) / 3600;
    return d + m + s;
  };

  const readGps = (ifdOffset: number): ExifGps | undefined => {
    if (ifdOffset < tiffStart || ifdOffset + 2 > view.byteLength) return undefined;
    const count = u16(ifdOffset);
    let latRef = "";
    let lonRef = "";
    let latRationals: [number, number][] = [];
    let lonRationals: [number, number][] = [];
    let hasLat = false;
    let hasLon = false;
    for (let i = 0; i < count; i++) {
      const entry = ifdOffset + 2 + i * 12;
      if (entry + 12 > view.byteLength) break;
      const tag = u16(entry);
      const type = u16(entry + 2);
      const cnt = u32(entry + 4);
      if (tag === 0x0001) {
        latRef = readAscii(entry, cnt);
      } else if (tag === 0x0002 && type === TYPE_RATIONAL && cnt === 3) {
        const base = tiffStart + u32(entry + 8);
        latRationals = [
          [u32(base), u32(base + 4)],
          [u32(base + 8), u32(base + 12)],
          [u32(base + 16), u32(base + 20)],
        ];
        hasLat = true;
      } else if (tag === 0x0003) {
        lonRef = readAscii(entry, cnt);
      } else if (tag === 0x0004 && type === TYPE_RATIONAL && cnt === 3) {
        const base = tiffStart + u32(entry + 8);
        lonRationals = [
          [u32(base), u32(base + 4)],
          [u32(base + 8), u32(base + 12)],
          [u32(base + 16), u32(base + 20)],
        ];
        hasLon = true;
      }
    }
    if (!hasLat || !hasLon) return undefined;
    const lat = dmsToDec(latRationals);
    const lon = dmsToDec(lonRationals);
    const signedLat = latRef.toUpperCase() === "S" ? -lat : lat;
    const signedLon = lonRef.toUpperCase() === "W" ? -lon : lon;
    return {
      lat: signedLat,
      lon: signedLon,
      latRef,
      lonRef,
      displayLat: `${lat.toFixed(6)}° ${latRef}`,
      displayLon: `${lon.toFixed(6)}° ${lonRef}`,
    };
  };

  const readIfd = (ifdOffset: number) => {
    if (visited.has(ifdOffset) || ifdOffset < tiffStart || ifdOffset + 2 > view.byteLength) return;
    visited.add(ifdOffset);
    const count = u16(ifdOffset);
    for (let i = 0; i < count; i++) {
      const entry = ifdOffset + 2 + i * 12;
      if (entry + 12 > view.byteLength) break;
      const tag = u16(entry);
      const type = u16(entry + 2);
      const cnt = u32(entry + 4);
      const name =
        IFD0_TAGS[tag] ?? EXIF_TAGS[tag] ?? GPS_TAGS[tag] ?? `Unknown (0x${tag.toString(16).padStart(4, "0")})`;
      const value = readValue(entry, type, cnt);
      fields.push({ tag: `0x${tag.toString(16).padStart(4, "0")}`, name, value });

      if (tag === 0x8769 && type === TYPE_LONG) {
        readIfd(tiffStart + u32(entry + 8));
      }
      if (tag === 0x8825 && type === TYPE_LONG) {
        const gpsIfd = tiffStart + u32(entry + 8);
        readIfd(gpsIfd);
        gps = readGps(gpsIfd);
      }
    }
  };

  readIfd(tiffStart + u32(tiffStart + 4));

  const filtered = fields
    .filter((f) => f.name !== "Exif IFD Pointer" && f.name !== "GPS IFD Pointer")
    .map((f) => enrichField({ ...f, value: formatFractions(f.value) }));

  return {
    hasExif: filtered.length > 0,
    fields: filtered,
    gps,
    rawHex,
  };
}