import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { FileDropzone } from "../../../components/shared/FileDropzone";
import {
  Pane,
  Field,
  SliderInput,
  SelectInput,
  PrimaryButton,
  SecondaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { Download, Loader2 } from "lucide-react";
import { compressImage, dataUrlToBlob, fileSizeLabel } from "./logic";
import type { CompressResult, OutputFormat } from "./logic";
import { downloadFile } from "../../../utils/download";

export default function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.8);
  const [format, setFormat] = useState<string>("webp");
  const [result, setResult] = useState<CompressResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSelect = (f: File) => {
    setFile(f);
    setResult(null);
    setError("");
  };

  const handleClear = () => {
    setFile(null);
    setResult(null);
    setError("");
  };

  const handleCompress = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const res = await compressImage(file, quality, format as OutputFormat);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Compression failed.");
    } finally {
      setBusy(false);
    }
  };

  const savings =
    file && result ? Math.max(0, Math.round((1 - result.size / file.size) * 100)) : 0;
  const outExt = format === "jpeg" ? "jpg" : "webp";
  const outName = file ? `${file.name.replace(/\.[^.]+$/, "")}-compressed.${outExt}` : "compressed.webp";

  return (
    <ToolLayout
      toolId="image-compressor"
      title="Image Compressor"
      description="Compress PNG, JPG, and WebP images client-side before uploading, with live savings statistics."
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
            sublabel="PNG, JPG, WebP"
            currentFile={file}
            onClear={handleClear}
          />
        </Pane>

        <Pane title="Compression Settings">
          <div className="space-y-4">
            <SliderInput
              label="Quality"
              value={Math.round(quality * 100)}
              min={10}
              max={100}
              suffix="%"
              onChange={(v) => setQuality(v / 100)}
            />
            <Field label="Output Format">
              <SelectInput
                value={format}
                onChange={setFormat}
                options={[
                  { value: "jpeg", label: "JPEG (smaller, no transparency)" },
                  { value: "webp", label: "WebP (modern, smaller)" },
                ]}
              />
            </Field>
            <PrimaryButton onClick={handleCompress} disabled={!file || busy} className="w-full justify-center">
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              Compress
            </PrimaryButton>
            {error && <p className="text-[11px] font-mono text-red-500">{error}</p>}
          </div>
        </Pane>

        <Pane title="Result">
          {result ? (
            <div className="space-y-4">
              <img
                src={result.dataUrl}
                alt="Compressed preview"
                className="max-h-40 rounded-xl border border-neutral-200 dark:border-neutral-700"
              />
              <div className="grid grid-cols-1 gap-3">
                <StatCard label="Before" value={file ? fileSizeLabel(file.size) : "—"} accent="text-neutral-700 dark:text-neutral-300" />
                <StatCard label="After" value={fileSizeLabel(result.size)} accent="text-blue-600 dark:text-blue-400" />
                <StatCard
                  label={`Saved (${savings}%)`}
                  value={`${savings}%`}
                  accent={savings > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}
                />
              </div>
              <SecondaryButton
                onClick={() => downloadFile(dataUrlToBlob(result.dataUrl), outName)}
                className="w-full justify-center"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </SecondaryButton>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              Pick an image and press Compress to see savings.
            </p>
          )}
        </Pane>
      </div>
    </ToolLayout>
  );
}