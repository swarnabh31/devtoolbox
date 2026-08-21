import React, { useRef, useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  Pane,
  PrimaryButton,
  SecondaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { File, Upload, X, FilePlus2, Loader2, Download, CheckCircle2 } from "lucide-react";
import { mergePdfs } from "./logic";
import type { MergeResult } from "./logic";
import { downloadFile } from "../../../utils/download";

function MultiFileDropzone({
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
        <div className="space-y-2">
          {files.map((f, i) => (
            <div
              key={`${f.name}-${i}`}
              className="flex items-center justify-between p-3 bg-neutral-100 dark:bg-neutral-800/80 rounded-xl border border-neutral-200 dark:border-neutral-700"
            >
              <div className="flex items-center gap-3 overflow-hidden min-w-0">
                <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg shrink-0">
                  <File className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200 truncate">
                    {f.name}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {(f.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={() => onRemove(i)}
                aria-label="Remove file"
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
            /\.pdf$/i.test(f.name)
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
          accept="application/pdf"
          multiple
          onChange={(e) => {
            const picked = Array.from((e.target.files ?? []) as unknown as File[]);
            if (picked.length > 0) onAdd(picked);
            e.target.value = "";
          }}
          className="hidden"
        />
        <div className="p-3 bg-neutral-200/60 dark:bg-neutral-800 rounded-full mb-3 text-neutral-600 dark:text-neutral-300">
          <Upload className="w-5 h-5" />
        </div>
        <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
          Click or drag & drop PDFs here
        </p>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
          Add multiple PDF files to merge
        </p>
      </div>
    </div>
  );
}

export default function PdfMergerTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [result, setResult] = useState<MergeResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleMerge = async () => {
    if (files.length < 2) return;
    setBusy(true);
    setError("");
    try {
      const res = await mergePdfs(files);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Merge failed.");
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
      toolId="pdf-merger"
      title="PDF Merger"
      description="Combine multiple PDF documents into a single organized file, preserving page order."
      category="pdf"
      onReset={reset}
      onLoadExample={() => {}}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Pane title="Documents">
          <MultiFileDropzone
            files={files}
            onAdd={(added) => setFiles((prev) => [...prev, ...added])}
            onRemove={(i) => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
          />
          {error && <p className="text-[11px] font-mono text-red-500">{error}</p>}
        </Pane>

        <Pane title="Merge">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <StatCard label="Files" value={files.length} accent="text-blue-600 dark:text-blue-400" />
              <StatCard
                label="Total Size"
                value={`${(files.reduce((sum, f) => sum + f.size, 0) / 1024).toFixed(0)} KB`}
                accent="text-neutral-700 dark:text-neutral-300"
              />
              {result && (
                <StatCard
                  label="Output Pages"
                  value={result.pageCount}
                  accent="text-emerald-600 dark:text-emerald-400"
                />
              )}
            </div>

            <PrimaryButton
              onClick={handleMerge}
              disabled={files.length < 2 || busy}
              className="w-full justify-center"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FilePlus2 className="w-3.5 h-3.5" />}
              Merge PDFs
            </PrimaryButton>

            {result && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <p className="text-xs text-emerald-700 dark:text-emerald-400">
                    Merged {result.sourceCount} files into {result.pageCount} pages.
                  </p>
                </div>
                <SecondaryButton
                  onClick={() =>
                    downloadFile(new Blob([result.bytes], { type: "application/pdf" }), "merged.pdf")
                  }
                  className="w-full justify-center"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download merged.pdf
                </SecondaryButton>
              </div>
            )}
          </div>
        </Pane>
      </div>
    </ToolLayout>
  );
}