import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { FileDropzone } from "../../../components/shared/FileDropzone";
import {
  Pane,
  Field,
  SelectInput,
  PrimaryButton,
  SecondaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { Download, Loader2 } from "lucide-react";
import { baseName, convertImage, dataUrlToBlob } from "./logic";
import type { ConvertResult, OutputFormat } from "./logic";
import { downloadFile } from "../../../utils/download";

// Side-effect import: kicks off fetch+compile of the AVIF/JXL wasm binaries
// (wasm-init.ts). Safe to import once; it is a no-op in the Node harness.
import "./wasm-init";

export default function ImageFormatConverterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<string>("webp");
  const [result, setResult] = useState<ConvertResult | null>(null);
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

  const handleConvert = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const res = await convertImage(file, format as OutputFormat);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed.");
    } finally {
      setBusy(false);
    }
  };

  const outName = file ? `${baseName(file)}${result?.extension ?? ".png"}` : "converted.png";

  return (
    <ToolLayout
      toolId="image-format-converter"
      title="Image Format Converter"
      description="Convert between PNG, JPG, WebP, AVIF, and JPEG XL formats instantly, all in the browser."
      category="image"
      onReset={handleClear}
      onLoadExample={() => {}}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Pane title="Image">
          <FileDropzone
            onFileSelect={handleSelect}
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            label="Click or drag & drop an image"
            sublabel="PNG, JPG, WebP, GIF, SVG"
            currentFile={file}
            onClear={handleClear}
          />
        </Pane>

        <Pane title="Target Format">
          <div className="space-y-4">
            <Field label="Convert To">
              <SelectInput
                value={format}
                onChange={setFormat}
                options={[
                  { value: "png", label: "PNG (lossless)" },
                  { value: "jpeg", label: "JPG (smaller, no transparency)" },
                  { value: "webp", label: "WebP (modern)" },
                  { value: "avif", label: "AVIF (high efficiency)" },
                  { value: "jxl", label: "JPEG XL (next-gen)" },
                ]}
              />
            </Field>
            <PrimaryButton onClick={handleConvert} disabled={!file || busy} className="w-full justify-center">
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              Convert
            </PrimaryButton>
            {error && <p className="text-[11px] font-mono text-red-500">{error}</p>}
          </div>
        </Pane>

        <Pane title="Result">
          {result && result.dataUrl ? (
            <div className="space-y-4">
              <img
                src={result.dataUrl}
                alt="Converted preview"
                className="max-h-40 rounded-xl border border-neutral-200 dark:border-neutral-700"
              />
              <div className="grid grid-cols-2 gap-3">
                <StatCard label="Dimensions" value={`${result.width} × ${result.height}`} />
                <StatCard label="Format" value={format.toUpperCase()} />
              </div>
              <SecondaryButton
                onClick={() => downloadFile(dataUrlToBlob(result.dataUrl), outName)}
                className="w-full justify-center"
              >
                <Download className="w-3.5 h-3.5" />
                Download {outName}
              </SecondaryButton>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              Pick an image, choose a target format, and press Convert.
            </p>
          )}
        </Pane>
      </div>
    </ToolLayout>
  );
}