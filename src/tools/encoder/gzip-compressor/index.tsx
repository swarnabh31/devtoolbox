import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, RadioGroup, CodeOutput, Pane, StatCard } from "../../../components/shared/kit";
import { compressText, decompressText } from "./logic";
import type { CompressionAlgorithm, CompressionMode } from "./logic";

const SAMPLE = `DevToolbox is a collection of offline developer utilities.
This sample text repeats to demonstrate compression savings.
DevToolbox is a collection of offline developer utilities.
This sample text repeats to demonstrate compression savings.`;

export default function GzipCompressorTool() {
  const [mode, setMode] = useState<CompressionMode>("compress");
  const [algorithm, setAlgorithm] = useState<CompressionAlgorithm>("gzip");
  const [input, setInput] = useState(SAMPLE);

  const result =
    mode === "compress" ? compressText(input, algorithm) : decompressText(input, algorithm);

  const savings =
    result.success && mode === "compress" && result.inputBytes > 0
      ? Math.round(((result.inputBytes - result.outputBytes) / result.inputBytes) * 100)
      : 0;

  return (
    <ToolLayout
      toolId="gzip-compressor"
      title="Gzip Compressor"
      description="Compress plain text into Base64 Gzip or Deflate streams using Pako, and decompress streams back to readable text with byte-savings stats."
      category="encoder"
      onReset={() => {
        setInput("");
        setMode("compress");
        setAlgorithm("gzip");
      }}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Pane title="Operation">
            <RadioGroup
              name="gzip-mode"
              value={mode}
              onChange={(v) => setMode(v as CompressionMode)}
              options={[
                { value: "compress", label: "Compress" },
                { value: "decompress", label: "Decompress" },
              ]}
            />
          </Pane>
          <Pane title="Algorithm">
            <RadioGroup
              name="gzip-algo"
              value={algorithm}
              onChange={(v) => setAlgorithm(v as CompressionAlgorithm)}
              options={[
                { value: "gzip", label: "Gzip" },
                { value: "deflate", label: "Deflate" },
              ]}
            />
          </Pane>
        </div>

        {result.success && mode === "compress" && (
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Input Bytes" value={`${result.inputBytes}`} accent="text-neutral-700 dark:text-neutral-300" />
            <StatCard label="Compressed Bytes" value={`${result.outputBytes}`} accent="text-blue-600 dark:text-blue-400" />
            <StatCard label="Savings" value={`${savings}%`} accent="text-emerald-600 dark:text-emerald-400" />
          </div>
        )}
        {result.success && mode === "decompress" && (
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Input Bytes (Base64)" value={`${result.inputBytes}`} accent="text-neutral-700 dark:text-neutral-300" />
            <StatCard label="Decompressed Bytes" value={`${result.outputBytes}`} accent="text-blue-600 dark:text-blue-400" />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              {mode === "compress" ? "Plain Text" : "Base64 Stream"}
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              placeholder={
                mode === "compress"
                  ? "Enter text to compress..."
                  : "Paste Base64 gzip/deflate data..."
              }
            />
            {!result.success && <p className="text-[11px] font-mono text-red-500">{result.error}</p>}
          </div>

          <CodeOutput
            value={result.success ? result.output : ""}
            filename={mode === "compress" ? `output.${algorithm === "gzip" ? "gz.b64" : "deflate.b64"}` : "output.txt"}
            label={mode === "compress" ? "Base64 Stream" : "Decompressed Text"}
            emptyPlaceholder={result.error ? "Operation failed — see the error above." : "Enter input above to run the operation."}
          />
        </div>
      </div>
    </ToolLayout>
  );
}