import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { FileDropzone } from "../../../components/shared/FileDropzone";
import {
  Pane,
  SliderInput,
  PrimaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { Loader2, Palette } from "lucide-react";
import { extractPalette } from "./logic";
import type { PaletteSwatch } from "./logic";

export default function ColorExtractorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [paletteSize, setPaletteSize] = useState(5);
  const [swatches, setSwatches] = useState<PaletteSwatch[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSelect = (f: File) => {
    setFile(f);
    setSwatches([]);
    setError("");
  };

  const handleClear = () => {
    setFile(null);
    setSwatches([]);
    setError("");
  };

  const handleExtract = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const palette = await extractPalette(file, paletteSize);
      setSwatches(palette);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Palette extraction failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolLayout
      toolId="color-extractor"
      title="Color Extractor"
      description="Extract dominant color palettes and hex codes from uploaded photos using quantization."
      category="image"
      onReset={handleClear}
      onLoadExample={() => {}}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Pane title="Image">
          <FileDropzone
            onFileSelect={handleSelect}
            accept="image/*"
            label="Click or drag & drop a photo"
            sublabel="Any image format works"
            currentFile={file}
            onClear={handleClear}
          />
          {busy && (
            <p className="flex items-center gap-2 text-xs text-neutral-500 mt-3">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Analyzing pixels…
            </p>
          )}
          {error && <p className="text-[11px] font-mono text-red-500 mt-3">{error}</p>}
        </Pane>

        <Pane title="Settings">
          <div className="space-y-4">
            <SliderInput
              label="Palette Size"
              value={paletteSize}
              min={3}
              max={10}
              onChange={setPaletteSize}
            />
            <PrimaryButton onClick={handleExtract} disabled={!file || busy} className="w-full justify-center">
              <Palette className="w-3.5 h-3.5" />
              Extract Colors
            </PrimaryButton>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
              The image is downscaled to ~80px, pixels are bucketed into 4-bit RGB
              bins, and the most frequent buckets become the palette.
            </p>
          </div>
        </Pane>

        <Pane title="Palette">
          {swatches.length > 0 ? (
            <div className="space-y-3">
              {swatches.map((s, i) => (
                <div
                  key={`${s.hex}-${i}`}
                  className="flex items-center gap-3 p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900"
                >
                  <div
                    className="h-10 w-10 shrink-0 rounded-lg border border-neutral-200 dark:border-neutral-700"
                    style={{ backgroundColor: s.hex }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-mono font-semibold text-neutral-800 dark:text-neutral-200">
                      {s.hex}
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {s.percent.toFixed(1)}% of pixels · #{i + 1}
                    </p>
                  </div>
                  <CopyButton value={s.hex} label="" className="!px-2 shrink-0" />
                </div>
              ))}
              <StatCard
                label="Dominant Color"
                value={swatches[0].hex}
                accent="text-blue-600 dark:text-blue-400"
              />
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              Upload a photo and press Extract Colors.
            </p>
          )}
        </Pane>
      </div>
    </ToolLayout>
  );
}