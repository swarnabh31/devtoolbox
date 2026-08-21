import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { FileDropzone } from "../../../components/shared/FileDropzone";
import {
  Pane,
  Field,
  RadioGroup,
  CheckInput,
  CodeOutput,
  StatCard,
} from "../../../components/shared/kit";
import { Loader2 } from "lucide-react";
import { baseName, dataUrlMime, fileToDataUrl, htmlImgTag, rawBase64 } from "./logic";
import type { OutputStyle } from "./logic";

export default function Base64ImageEncoderTool() {
  const [file, setFile] = useState<File | null>(null);
  const [style, setStyle] = useState<OutputStyle>("dataurl");
  const [includeMime, setIncludeMime] = useState(true);
  const [dataUrl, setDataUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSelect = async (f: File) => {
    setFile(f);
    setError("");
    setBusy(true);
    try {
      const url = await fileToDataUrl(f);
      setDataUrl(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read file.");
    } finally {
      setBusy(false);
    }
  };

  const handleClear = () => {
    setFile(null);
    setDataUrl("");
    setError("");
  };

  const output = dataUrl
    ? style === "raw"
      ? rawBase64(dataUrl)
      : style === "imgtag"
        ? htmlImgTag(dataUrl, file?.name ?? "image")
        : includeMime
          ? dataUrl
          : rawBase64(dataUrl)
    : "";

  const raw = dataUrl ? rawBase64(dataUrl) : "";
  const outExt = "txt";

  return (
    <ToolLayout
      toolId="base64-image-encoder"
      title="Base64 Image Encoder"
      description="Convert image files into Data URL base64 strings, raw base64, or ready-to-paste HTML img tags."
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
            sublabel="PNG, JPG, WebP, SVG, GIF"
            currentFile={file}
            onClear={handleClear}
          />
          {busy && (
            <p className="flex items-center gap-2 text-xs text-neutral-500 mt-3">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Encoding…
            </p>
          )}
          {error && <p className="text-[11px] font-mono text-red-500 mt-3">{error}</p>}
        </Pane>

        <Pane title="Output Style" className="lg:col-span-2">
          <div className="space-y-4">
            <Field label="Format">
              <RadioGroup
                name="base64-style"
                value={style}
                onChange={(v) => setStyle(v as OutputStyle)}
                options={[
                  { value: "dataurl", label: "Data URL" },
                  { value: "imgtag", label: "<img> tag" },
                  { value: "raw", label: "Raw base64" },
                ]}
              />
            </Field>

            <CheckInput
              label="Include MIME prefix"
              hint="e.g. data:image/png;base64, — disabled for the <img> tag style."
              checked={includeMime}
              onChange={setIncludeMime}
            />

            {dataUrl && (
              <div className="grid grid-cols-3 gap-3">
                <StatCard
                  label="MIME"
                  value={dataUrlMime(dataUrl)}
                  accent="text-neutral-700 dark:text-neutral-300"
                />
                <StatCard
                  label="Base64 Length"
                  value={raw.length.toLocaleString()}
                  accent="text-blue-600 dark:text-blue-400"
                />
                <StatCard
                  label="Estimated Size"
                  value={`${Math.round(raw.length * 0.75 / 1024)} KB`}
                  accent="text-emerald-600 dark:text-emerald-400"
                />
              </div>
            )}
          </div>
        </Pane>
      </div>

      <div className="mt-4">
        <CodeOutput
          value={output}
          filename={`${file ? baseName(file) : "image"}-base64.${outExt}`}
          label={style === "imgtag" ? "HTML <img> Tag" : style === "raw" ? "Raw Base64" : "Data URL"}
          emptyPlaceholder={
            error || "Upload an image to generate its base64 representation."
          }
        />
      </div>
    </ToolLayout>
  );
}