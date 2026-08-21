export type ResizeUnit = "pixels" | "percent";

export interface ImageInfo {
  width: number;
  height: number;
  size: number;
}

export interface TargetDimensions {
  width: number;
  height: number;
  error?: string;
}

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

export function computeTargetDimensions(
  origWidth: number,
  origHeight: number,
  width: number,
  height: number,
  unit: ResizeUnit,
  aspectLock: boolean
): TargetDimensions {
  if (origWidth <= 0 || origHeight <= 0) {
    return { width: 0, height: 0, error: "Source image has invalid dimensions." };
  }
  if (unit === "percent") {
    const scale = Math.max(1, Math.min(1000, width)) / 100;
    return {
      width: Math.max(1, Math.round((origWidth * scale) / 1) / 1),
      height: Math.max(1, Math.round((origHeight * scale) / 1) / 1),
    };
  }
  const ratio = origWidth / origHeight;
  const hasWidth = width > 0;
  const hasHeight = height > 0;
  let w: number;
  let h: number;
  if (aspectLock && ((hasWidth && !hasHeight) || (hasHeight && !hasWidth))) {
    // Single-dimension input: lock the other dimension to the source aspect.
    const target = Math.max(1, Math.round(hasWidth ? width : height));
    w = hasWidth ? target : Math.round(target * ratio);
    h = hasWidth ? Math.round(target / ratio) : target;
  } else if (aspectLock && hasWidth && hasHeight) {
    // Both provided: fit aspect using the dimension that dominates.
    const tw = Math.round(width);
    const th = Math.round(height);
    if (tw / th > ratio) {
      w = Math.round(th * ratio);
      h = th;
    } else {
      w = tw;
      h = Math.round(tw / ratio);
    }
  } else {
    w = Math.round(width);
    h = Math.round(height);
  }
  return {
    width: Math.max(1, w),
    height: Math.max(1, h),
  };
}

export interface ResizeResult {
  dataUrl: string;
  width: number;
  height: number;
  size: number;
}

export async function resizeImageToDataUrl(
  file: File,
  targetWidth: number,
  targetHeight: number
): Promise<ResizeResult> {
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  const mime = ["image/png", "image/jpeg", "image/webp"].includes(file.type)
    ? file.type
    : "image/png";
  const dataUrl = canvas.toDataURL(mime, 0.92);
  const bytes = atob(dataUrl.split(",")[1]);
  return { dataUrl, width: targetWidth, height: targetHeight, size: bytes.length };
}

export function fileSizeLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, payload] = dataUrl.split(",");
  const mime = header.match(/^data:([^;,]+)/)?.[1] ?? "application/octet-stream";
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}