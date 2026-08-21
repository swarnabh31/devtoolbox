import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { FileDropzone } from "../../../components/shared/FileDropzone";
import {
  Pane,
  Field,
  RadioGroup,
  NumberInput,
  PrimaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { Download, Loader2, Scissors } from "lucide-react";
import { extractPageRange, getPdfPageCount, splitAllPages } from "./logic";
import type { SplitPage } from "./logic";
import { downloadFile } from "../../../utils/download";

type SplitMode = "range" | "all";

export default function PdfSplitterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<SplitMode>("range");
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pages, setPages] = useState<SplitPage[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSelect = async (f: File) => {
    setFile(f);
    setPages([]);
    setError("");
    try {
      const count = await getPdfPageCount(f);
      setTotalPages(count);
      setFrom(1);
      setTo(count);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read PDF page count.");
    }
  };

  const handleClear = () => {
    setFile(null);
    setPages([]);
    setTotalPages(0);
    setError("");
  };

  const handleSplit = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const out =
        mode === "all"
          ? await splitAllPages(file)
          : await extractPageRange(file, from, to);
      setPages(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Split failed.");
    } finally {
      setBusy(false);
    }
  };

  const base = file ? file.name.replace(/\.pdf$/i, "") : "split";

  return (
    <ToolLayout
      toolId="pdf-splitter"
      title="PDF Splitter"
      description="Split PDF pages into individual documents or extract a specific page range."
      category="pdf"
      onReset={handleClear}
      onLoadExample={() => {}}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Pane title="PDF">
          <FileDropzone
            onFileSelect={handleSelect}
            accept="application/pdf"
            label="Click or drag & drop a PDF"
            sublabel="Any PDF up to browser memory limits"
            currentFile={file}
            onClear={handleClear}
          />
          {error && <p className="text-[11px] font-mono text-red-500">{error}</p>}
        </Pane>

        <Pane title="Split Options">
          <div className="space-y-4">
            <Field label="Mode">
              <RadioGroup
                name="split-mode"
                value={mode}
                onChange={(v) => setMode(v as SplitMode)}
                options={[
                  { value: "range", label: "Extract range" },
                  { value: "all", label: "Split all pages" },
                ]}
              />
            </Field>

            {mode === "range" && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="From page">
                  <NumberInput
                    value={from}
                    min={1}
                    onChange={(e) => setFrom(Number(e.target.value))}
                  />
                </Field>
                <Field label="To page">
                  <NumberInput
                    value={to}
                    min={1}
                    onChange={(e) => setTo(Number(e.target.value))}
                  />
                </Field>
              </div>
            )}

            <PrimaryButton onClick={handleSplit} disabled={!file || busy} className="w-full justify-center">
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Scissors className="w-3.5 h-3.5" />}
              Split
            </PrimaryButton>
          </div>
        </Pane>

        <Pane title="Result">
          {totalPages > 0 && (
            <StatCard label="Total Pages" value={totalPages} accent="text-blue-600 dark:text-blue-400" />
          )}
          {pages.length > 0 && (
            <div className="mt-4 space-y-2 max-h-[320px] overflow-y-auto pr-1">
              {pages.map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200 truncate">
                      {p.name}
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {(p.bytes.length / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <button
                    onClick={() => downloadFile(new Blob([p.bytes], { type: "application/pdf" }), p.name)}
                    aria-label={`Download ${p.name}`}
                    className="p-2 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 rounded-lg text-neutral-700 dark:text-neutral-200 transition-colors shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {!file && (
            <p className="text-xs text-neutral-500">
              Upload a PDF to split its pages.
            </p>
          )}
        </Pane>
      </div>
    </ToolLayout>
  );
}