import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, CodeOutput, RadioGroup, Pane } from "../../../components/shared/kit";
import { reverseLines } from "./logic";
import type { ReverseMode } from "./logic";

const SAMPLE = "The quick brown fox\njumps over the lazy dog\nhello world";

export default function ReverseLinesTool() {
  const [input, setInput] = useState(SAMPLE);
  const [mode, setMode] = useState<ReverseMode>("order");

  const output = reverseLines(input, mode);

  return (
    <ToolLayout
      toolId="reverse-lines"
      title="Reverse Lines"
      description="Reverse line order, word order, or character sequence in plain text."
      category="text"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <Pane title="Reverse Mode">
          <RadioGroup
            name="reverse-mode"
            value={mode}
            onChange={(v) => setMode(v as ReverseMode)}
            options={[
              { value: "order", label: "Reverse Line Order" },
              { value: "words", label: "Reverse Words per Line" },
              { value: "chars", label: "Reverse Characters" },
            ]}
          />
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Input Text
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={10}
              placeholder="Paste text to reverse..."
            />
          </div>
          <CodeOutput
            value={output}
            filename="reversed.txt"
            label="Reversed Output"
            emptyPlaceholder="Paste text above to reverse it."
          />
        </div>
      </div>
    </ToolLayout>
  );
}