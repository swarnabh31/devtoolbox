import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, RadioGroup, CodeOutput, Pane } from "../../../components/shared/kit";
import { textToBinary, binaryToText } from "./logic";

export default function BinaryConverterTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("Hello DevToolbox");

  const result = useMemo(
    () => (mode === "encode" ? textToBinary(input) : binaryToText(input)),
    [mode, input]
  );

  return (
    <ToolLayout
      toolId="binary-converter"
      title="Binary Converter"
      description="Convert text to 8-bit binary 0s and 1s strings and back, with tolerance for spaces and newlines in binary input."
      category="encoder"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(mode === "encode" ? "Hello DevToolbox" : "01001000 01101001")}
    >
      <div className="space-y-4">
        <Pane title="Mode">
          <RadioGroup
            name="binary-mode"
            value={mode}
            onChange={(v) => setMode(v as "encode" | "decode")}
            options={[
              { value: "encode", label: "Text → Binary" },
              { value: "decode", label: "Binary → Text" },
            ]}
          />
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              {mode === "encode" ? "Plain Text" : "Binary (8-bit groups)"}
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              placeholder={mode === "encode" ? "Enter text to convert..." : "Enter 8-bit binary groups, e.g. 01001000 01101001"}
            />
            {!result.success && <p className="text-[11px] font-mono text-red-500">{result.error}</p>}
          </div>

          <CodeOutput
            value={result.success ? result.output : ""}
            filename={mode === "encode" ? "binary.txt" : "decoded.txt"}
            label={mode === "encode" ? "Binary Output" : "Decoded Text"}
            emptyPlaceholder={result.error ? "Conversion failed — see the error above." : "Enter input above to see the result."}
          />
        </div>
      </div>
    </ToolLayout>
  );
}