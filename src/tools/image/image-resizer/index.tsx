import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { FileDropzone } from "../../../components/shared/FileDropzone";
import {
  Pane,
  Field,
  RadioGroup,
  NumberInput,
  CheckInput,
  PrimaryButton,
  SecondaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { Download, Loader2 } from "lucide-react";
import {
  computeTargetDimensions,
  dataUrlToBlob,
  fileSizeLabel,
  loadImage,
  resizeImageToDataUrl,
} from "./logic";
import type { ResizeUnit, ResizeResult, ImageInfo } from "./logic";
import { downloadFile } from "../../../utils/download";

const DEFAULT_WIDTH = 800;
const DEFAULT_HEIGHT = 600;

export default function ImageResizerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [unit, setUnit] = useState<ResizeUnit>("pixels");
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [height, setHeight] = useState(DEFAULT_HEIGHT);
  const [aspectLock, setAspectLock] = useState(true);
  const [original, setOriginal] = useState<ImageInfo | null>(null);
  const [result, setResult] = useState<ResizeResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSelect = async (f: File) => {
    setFile(f);
    setResult(null);
    setError("");
    try {
      const img = await loadImage(f);
      setOriginal({ width: img.naturalWidth, height: img.naturalHeight, size: f.size });
      if (unit === "pixels") {
        setWidth(img.naturalWidth);
        setHeight(img.naturalHeight);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load image.");
    }
  };

  const handleClear = () => {
    setFile(null);
    setOriginal(null);
    setResult(null);
    setError("");
  };

  const handleResize = async () => {
    if (!file || !original) return;
    const dims = computeTargetDimensions(original.width, original.height, width, height, unit, aspectLock);
    if (dims.error) {
      setError(dims.error);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await resizeImageToDataUrl(file, dims.width, dims.height);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Resize failed.");
    } finally {
      setBusy(false);
    }
  };

  const ext = file ? (file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg") : "png";
  const outName = file ? `${file.name.replace(/\.[^.]+$/, "")}-resized.${ext}` : "resized.png";

  return (
    <ToolLayout
      toolId="image-resizer"
      title="Image Resizer"
      description="Resize images by pixels or percentage with aspect-ratio locking, then preview and download the result."
      category="image"
      onReset={handleClear}
      onLoadExample={() => {}}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Pane title="Image">
          <FileDropzone
            onFileSelect={handleSelect}
            accept="image/*"
            label="Click or drag & drop an image"
            sublabel="PNG, JPG, WebP, GIF, SVG"
            currentFile={file}
            onClear={handleClear}
          />
        </Pane>

        <Pane title="Settings">
          <div className="space-y-4">
            <Field label="Units">
              <RadioGroup
                name="resize-unit"
                value={unit}
                onChange={(v) => setUnit(v as ResizeUnit)}
                options={[
                  { value: "pixels", label: "Pixels" },
                  { value: "percent", label: "Percent" },
                ]}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label={unit === "pixels" ? "Width" : "Scale (%)"}>
                <NumberInput
                  value={width}
                  min={1}
                  onChange={(e) => setWidth(Number(e.target.value))}
                />
              </Field>
              <Field label={unit === "pixels" ? "Height" : "Height (%)"}>
                <NumberInput
                  value={height}
                  min={1}
                  onChange={(e) => setHeight(Number(e.target.value))}
                />
              </Field>
            </div>

            <CheckInput
              label="Lock aspect ratio"
              hint="Missing dimension is derived automatically."
              checked={aspectLock}
              onChange={setAspectLock}
            />

            {original && (
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono">
                Original: {original.width} × {original.height}px · {fileSizeLabel(original.size)}
              </p>
            )}

            <PrimaryButton onClick={handleResize} disabled={!file || busy} className="w-full justify-center">
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              Resize
            </PrimaryButton>

            {error && <p className="text-[11px] font-mono text-red-500">{error}</p>}
          </div>
        </Pane>

        <Pane title="Result" className="lg:col-span-3">
          {result ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
              <div className="md:col-span-2">
                <img
                  src={result.dataUrl}
                  alt="Resized preview"
                  className="max-w-full max-h-[320px] rounded-xl border border-neutral-200 dark:border-neutral-700"
                />
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <StatCard label="New Size" value={`${result.width} × ${result.height}`} />
                  <StatCard label="File Size" value={fileSizeLabel(result.size)} />
                </div>
                <SecondaryButton
                  onClick={() => downloadFile(dataUrlToBlob(result.dataUrl), outName)}
                  className="w-full justify-center"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download {outName}
                </SecondaryButton>
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              Pick an image, set your dimensions, and press Resize.
            </p>
          )}
        </Pane>
      </div>
    </ToolLayout>
  );
}