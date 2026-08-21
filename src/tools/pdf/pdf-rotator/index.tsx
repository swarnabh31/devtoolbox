import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { FileDropzone } from "../../../components/shared/FileDropzone";
import {
  Pane,
  Field,
  SelectInput,
  RadioGroup,
  NumberInput,
  PrimaryButton,
  SecondaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { Download, Loader2, RotateCw } from "lucide-react";
import { getPdfPageCount, rotatePdf } from "./logic";
import type { ApplyMode, Rotation } from "./logic";
import { downloadFile } from "../../../utils/download";

export default function PdfRotatorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [rotation, setRotation] = useState<string>("90");
  const [mode, setMode] = useState<ApplyMode>("all");
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [result, setResult] = useState<{ bytes: Uint8Array; pageCount: number; rotatedCount: number } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSelect = async (f: File) => {
    setFile(f);
    setResult(null);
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
    setResult(null);
    setTotalPages(0);
    setError("");
  };

  const handleRotate = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const res = await rotatePdf(file, Number(rotation) as Rotation, mode, from, to);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Rotation failed.");
    } finally {
      setBusy(false);
    }
  };

  const outName = file ? `${file.name.replace(/\.pdf$/i, "")}-rotated-${rotation}.pdf` : "rotated.pdf";

  return (
    <ToolLayout
      toolId="pdf-rotator"
      title="PDF Rotator"
      description="Rotate individual PDF pages 90°, 180°, or 270° clockwise and re-save the document."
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

        <Pane title="Rotation">
          <div className="space-y-4">
            <Field label="Rotate">
              <SelectInput
                value={rotation}
                onChange={setRotation}
                options={[
                  { value: "90", label: "90° clockwise" },
                  { value: "180", label: "180°" },
                  { value: "270", label: "270° clockwise" },
                ]}
              />
            </Field>

            <Field label="Apply To">
              <RadioGroup
                name="rotate-mode"
                value={mode}
                onChange={(v) => setMode(v as ApplyMode)}
                options={[
                  { value: "all", label: "All pages" },
                  { value: "range", label: "Page range" },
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

            <PrimaryButton onClick={handleRotate} disabled={!file || busy} className="w-full justify-center">
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCw className="w-3.5 h-3.5" />}
              Rotate
            </PrimaryButton>
          </div>
        </Pane>

        <Pane title="Result">
          {totalPages > 0 && (
            <StatCard label="Total Pages" value={totalPages} accent="text-blue-600 dark:text-blue-400" />
          )}
          {result && (
            <div className="mt-4 space-y-3">
              <StatCard
                label="Pages Rotated"
                value={result.rotatedCount}
                accent="text-emerald-600 dark:text-emerald-400"
              />
              <SecondaryButton
                onClick={() =>
                  downloadFile(new Blob([result.bytes], { type: "application/pdf" }), outName)
                }
                className="w-full justify-center"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </SecondaryButton>
            </div>
          )}
          {!file && (
            <p className="text-xs text-neutral-500">
              Upload a PDF and choose a rotation to apply.
            </p>
          )}
        </Pane>
      </div>
    </ToolLayout>
  );
}