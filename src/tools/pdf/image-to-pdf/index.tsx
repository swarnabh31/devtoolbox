import React, { useEffect, useRef, useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  Pane,
  Field,
  SelectInput,
  RadioGroup,
  PrimaryButton,
  SecondaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { Upload, X, Loader2, Download, FilePlus2 } from "lucide-react";
import { imagesToPdf } from "./logic";
import type { ImageToPdfResult, PageOrientation, PageSizeMode } from "./logic";
import { downloadFile } from "../../../utils/download";

function ImageThumb({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return (
    <img
      src={url}
      alt={file.name}
      className="h-16 w-16 object-cover rounded-lg border border-neutral-200 dark:border-neutral-700"
    />
  );
}

function MultiImageDropzone({
  files,
  onAdd,
  onRemove,
}: {
  files: File[];
  onAdd: (files: File[]) => void;
  onRemove: (index: number) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  return (
    <div className="space-y-3">
      {files.length > 0 && (
        <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
          {files.map((f, i) => (
            <div
              key={`${f.name}-${i}`}
              className="flex items-center gap-3 p-3 bg-neutral-100 dark:bg-neutral-800/80 rounded-xl border border-neutral-200 dark:border-neutral-700"
            >
              <ImageThumb file={f} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200 truncate">
                  {f.name}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {(f.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                onClick={() => onRemove(i)}
                aria-label="Remove image"
                className="p-1.5 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-lg text-neutral-500 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const dropped = Array.from(e.dataTransfer.files as unknown as File[]).filter((f) =>
            /^image\//.test(f.type)
          );
          if (dropped.length > 0) onAdd(dropped);
        }}
        className={`cursor-pointer flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl transition-all duration-150 text-center ${
          drag
            ? "border-blue-500 bg-blue-500/10"
            : "border-neutral-300 dark:border-neutral-700 bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-900/50 dark:hover:bg-neutral-800/50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          onChange={(e) => {
            const picked = Array.from((e.target.files ?? []) as unknown as File[]).filter((f) =>
              /^image\//.test(f.type)
            );
            if (picked.length > 0) onAdd(picked);
            e.target.value = "";
          }}
          className="hidden"
        />
        <div className="p-3 bg-neutral-200/60 dark:bg-neutral-800 rounded-full mb-3 text-neutral-600 dark:text-neutral-300">
          <Upload className="w-5 h-5" />
        </div>
        <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
          Click or drag & drop images here
        </p>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
          PNG, JPG, WebP — one PDF page per image
        </p>
      </div>
    </div>
  );
}

export default function ImageToPdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<string>("a4");
  const [orientation, setOrientation] = useState<PageOrientation>("portrait");
  const [result, setResult] = useState<ImageToPdfResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleConvert = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError("");
    try {
      const res = await imagesToPdf(files, pageSize as PageSizeMode, orientation);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setFiles([]);
    setResult(null);
    setError("");
  };

  return (
    <ToolLayout
      toolId="image-to-pdf"
      title="Image to PDF"
      description="Convert photos or document scans (PNG, JPG, WebP) into clean PDF files, one page per image."
      category="pdf"
      onReset={reset}
      onLoadExample={() => {}}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Pane title="Images" className="lg:col-span-1">
          <MultiImageDropzone
            files={files}
            onAdd={(added) => setFiles((prev) => [...prev, ...added])}
            onRemove={(i) => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
          />
          {error && <p className="text-[11px] font-mono text-red-500">{error}</p>}
        </Pane>

        <Pane title="PDF Settings" className="lg:col-span-1">
          <div className="space-y-4">
            <Field label="Page Size">
              <SelectInput
                value={pageSize}
                onChange={setPageSize}
                options={[
                  { value: "a4", label: "A4 (210 × 297 mm)" },
                  { value: "letter", label: "Letter (8.5 × 11 in)" },
                  { value: "fit", label: "Fit image exactly" },
                ]}
              />
            </Field>

            <Field label="Orientation">
              <RadioGroup
                name="pdf-orientation"
                value={orientation}
                onChange={(v) => setOrientation(v as PageOrientation)}
                options={[
                  { value: "portrait", label: "Portrait" },
                  { value: "landscape", label: "Landscape" },
                ]}
              />
            </Field>

            <PrimaryButton
              onClick={handleConvert}
              disabled={files.length === 0 || busy}
              className="w-full justify-center"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FilePlus2 className="w-3.5 h-3.5" />}
              Convert to PDF
            </PrimaryButton>
          </div>
        </Pane>

        <Pane title="Output" className="lg:col-span-1">
          <div className="space-y-3">
            <StatCard label="Images" value={files.length} accent="text-blue-600 dark:text-blue-400" />
            {result && (
              <>
                <StatCard label="PDF Pages" value={result.pageCount} accent="text-emerald-600 dark:text-emerald-400" />
                <SecondaryButton
                  onClick={() =>
                    downloadFile(new Blob([result.bytes], { type: "application/pdf" }), "images.pdf")
                  }
                  className="w-full justify-center"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download images.pdf
                </SecondaryButton>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Each image is centered and scaled to fit its page with a 36 pt margin.
                </p>
              </>
            )}
            {!result && (
              <p className="text-xs text-neutral-500">
                Add images and press Convert to build your PDF.
              </p>
            )}
          </div>
        </Pane>
      </div>
    </ToolLayout>
  );
}