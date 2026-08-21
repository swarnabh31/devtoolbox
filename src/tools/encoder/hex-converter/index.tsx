import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, RadioGroup, CodeOutput, Pane } from "../../../components/shared/kit";
import { textToHex, hexToText } from "./logic";

export default function HexConverterTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("Hello DevToolbox ✓");

  const result = useMemo(
    () => (mode === "encode" ? textToHex(input) : hexToText(input)),
    [mode, input]
  );

  return (
    <ToolLayout
      toolId="hex-converter"
      title="Hex Converter"
      description="Convert ASCII/UTF-8 strings into hexadecimal string bytes (space-separated) and decode hex back to text."
      category="encoder"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(mode === "encode" ? "Hello DevToolbox" : "48 65 6C 6C 6F")}
    >
      <div className="space-y-4">
        <Pane title="Mode">
          <RadioGroup
            name="hex-mode"
            value={mode}
            onChange={(v) => setMode(v as "encode" | "decode")}
            options={[
              { value: "encode", label: "Text → Hex" },
              { value: "decode", label: "Hex → Text" },
            ]}
          />
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              {mode === "encode" ? "Plain Text" : "Hex Bytes"}
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              placeholder={mode === "encode" ? "Enter text to convert..." : "Enter hex bytes, e.g. 48 65 6C 6C 6F"}
            />
            {!result.success && <p className="text-[11px] font-mono text-red-500">{result.error}</p>}
          </div>

          <CodeOutput
            value={result.success ? result.output : ""}
            filename={mode === "encode" ? "hex.txt" : "decoded.txt"}
            label={mode === "encode" ? "Hex Output" : "Decoded Text"}
            emptyPlaceholder={result.error ? "Conversion failed — see the error above." : "Enter input above to see the result."}
          />
        </div>
      </div>
    </ToolLayout>
  );
}