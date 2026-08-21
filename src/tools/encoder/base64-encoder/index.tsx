import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CopyButton } from "../../../components/shared/CopyButton";
import { encodeBase64, decodeBase64 } from "./logic";

export default function Base64EncoderTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("Hello DevToolbox!");

  const output = mode === "encode" ? encodeBase64(input) : decodeBase64(input);

  return (
    <ToolLayout
      toolId="base64-encoder"
      title="Base64 Encoder & Decoder"
      description="Safely encode plain text to UTF-8 Base64 or decode Base64 strings back to readable text."
      category="encoder"
      onReset={() => setInput("")}
      onLoadExample={() => setInput("DevToolbox 100+ Offline Developer Utilities")}
    >
      <div className="space-y-6">
        {/* Toggle mode */}
        <div className="flex items-center gap-2 p-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-fit">
          <button
            onClick={() => setMode("encode")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              mode === "encode"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
            }`}
          >
            Encode
          </button>
          <button
            onClick={() => setMode("decode")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              mode === "decode"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
            }`}
          >
            Decode
          </button>
        </div>

        {/* Input & Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Input {mode === "encode" ? "Text" : "Base64"}
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              placeholder={mode === "encode" ? "Enter text..." : "Enter Base64 string..."}
              className="w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                {mode === "encode" ? "Base64 Result" : "Decoded Text"}
              </label>
              <CopyButton value={output} />
            </div>
            <textarea
              readOnly
              value={output}
              rows={12}
              className="w-full p-4 bg-neutral-900 text-emerald-400 border border-neutral-800 rounded-2xl font-mono text-xs focus:outline-hidden"
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
