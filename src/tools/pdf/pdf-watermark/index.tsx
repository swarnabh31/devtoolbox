import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { FileDropzone } from "../../../components/shared/FileDropzone";
import {
  Pane,
  Field,
  SliderInput,
  TextInput,
  PrimaryButton,
  SecondaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { Download, Loader2, Stamp } from "lucide-react";
import { watermarkPdf, hexToRgb01 } from "./logic";
import type { WatermarkResult } from "./logic";
import { downloadFile } from "../../../utils/download";

const DEFAULT_COLOR = "#B91C1C";

export default function PdfWatermarkTool() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("CONFIDENTIAL");
  const [fontSize, setFontSize] = useState(48);
  const [opacity, setOpacity] = useState(0.15);
  const [angle, setAngle] = useState(30);
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [result, setResult] = useState<WatermarkResult | null>(null);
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

  const handleWatermark = async () => {
    if (!file || !text.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await watermarkPdf(file, text, fontSize, opacity, angle, color);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Watermarking failed.");
    } finally {
      setBusy(false);
    }
  };

  const outName = file ? `${file.name.replace(/\.pdf$/i, "")}-watermarked.pdf` : "watermarked.pdf";

  return (
    <ToolLayout
      toolId="pdf-watermark"
      title="PDF Watermark"
      description="Apply custom text watermarks with opacity and angle controls onto every PDF page."
      category="pdf"
      onReset={handleClear}
      onLoadExample={() => {
        setText("DRAFT — DO NOT DISTRIBUTE");
        setOpacity(0.2);
        setAngle(45);
      }}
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

        <Pane title="Watermark">
          <div className="space-y-4">
            <Field label="Watermark Text">
              <TextInput
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="e.g. CONFIDENTIAL"
              />
            </Field>

            <SliderInput
              label="Font Size"
              value={fontSize}
              min={12}
              max={120}
              suffix=" pt"
              onChange={setFontSize}
            />
            <SliderInput
              label="Opacity"
              value={Math.round(opacity * 100)}
              min={1}
              max={100}
              suffix="%"
              onChange={(v) => setOpacity(v / 100)}
            />
            <SliderInput
              label="Angle"
              value={angle}
              min={0}
              max={360}
              suffix="°"
              onChange={setAngle}
            />

            <Field label="Text Color">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-12 h-10 shrink-0 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  spellCheck={false}
                  placeholder="#RRGGBB"
                  className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
                />
              </div>
            </Field>
            {!hexToRgb01(color) && (
              <p className="text-[11px] font-mono text-red-500">
                Invalid color — falling back to red.
              </p>
            )}

            <PrimaryButton
              onClick={handleWatermark}
              disabled={!file || !text.trim() || busy}
              className="w-full justify-center"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Stamp className="w-3.5 h-3.5" />}
              Add Watermark
            </PrimaryButton>
          </div>
        </Pane>

        <Pane title="Result">
          {result && (
            <div className="space-y-3">
              <StatCard label="Pages" value={result.pageCount} accent="text-blue-600 dark:text-blue-400" />
              <StatCard
                label="Status"
                value="Done"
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
              Upload a PDF, style your watermark, and press Add Watermark.
            </p>
          )}
        </Pane>
      </div>
    </ToolLayout>
  );
}