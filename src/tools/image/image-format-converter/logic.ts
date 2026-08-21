import { encodeAvif, encodeJxl, hasWasm, type WasmFormat } from "./encoders";

export type OutputFormat = "png" | "jpeg" | "webp" | "avif" | "jxl";

export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode this image file."));
    };
    img.src = url;
  });
}

export interface ConvertResult {
  dataUrl: string;
  size: number;
  width: number;
  height: number;
  extension: string;
}

const MIME_TO_EXT: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/jxl": ".jxl",
};

function bufferToDataUrl(mime: string, bytes: Uint8Array): string {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:${mime};base64,${btoa(bin)}`;
}

function canonicalMime(format: OutputFormat): string {
  switch (format) {
    case "png":
      return "image/png";
    case "jpeg":
      return "image/jpeg";
    case "webp":
      return "image/webp";
    case "avif":
      return "image/avif";
    case "jxl":
      return "image/jxl";
  }
}

export async function convertImage(
  file: File,
  format: OutputFormat
): Promise<ConvertResult> {
  if (format === "png" && file.type === "image/svg+xml") {
    return { dataUrl: "", size: 0, width: 0, height: 0, extension: ".svg" };
  }
  const img = await loadImage(file);
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");
  if (format === "jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(img, 0, 0, w, h);

  if (format === "avif" || format === "jxl") {
    const encFormat = format as WasmFormat;
    if (!hasWasm(encFormat)) {
      throw new Error(
        `The ${encFormat.toUpperCase()} encoder is not initialized. Refresh the page or try again.`,
      );
    }
    const pixel = ctx.getImageData(0, 0, w, h);
    const bytes =
      format === "avif"
        ? await encodeAvif(w, h, pixel.data)
        : await encodeJxl(w, h, pixel.data);
    const mime = canonicalMime(format);
    return {
      dataUrl: bufferToDataUrl(mime, bytes),
      size: bytes.length,
      width: w,
      height: h,
      extension: MIME_TO_EXT[mime] ?? ".png",
    };
  }

  const mime = canonicalMime(format);
  const dataUrl = canvas.toDataURL(mime, 0.92);
  const bytes = atob(dataUrl.split(",")[1]);
  return {
    dataUrl,
    size: bytes.length,
    width: w,
    height: h,
    extension: MIME_TO_EXT[mime] ?? ".png",
  };
}

export function baseName(file: File): string {
  const dot = file.name.lastIndexOf(".");
  return dot > 0 ? file.name.slice(0, dot) : file.name;
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, payload] = dataUrl.split(",");
  const mime = header.match(/^data:([^;,]+)/)?.[1] ?? "application/octet-stream";
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}