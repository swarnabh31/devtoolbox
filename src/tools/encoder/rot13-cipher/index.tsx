import React, { useMemo, useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, NumberInput, CodeOutput, Pane } from "../../../components/shared/kit";
import { RefreshCw } from "lucide-react";
import { caesarShift } from "./logic";

export default function Rot13CipherTool() {
  const [input, setInput] = useState("Hello, DevToolbox! ROT13 is fun.");
  const [shift, setShift] = useState(13);

  const output = useMemo(() => caesarShift(input, shift), [input, shift]);

  return (
    <ToolLayout
      toolId="rot13-cipher"
      title="ROT13 / Caesar Cipher"
      description="Apply ROT13 or a custom shift Caesar cipher to rotate letters A–Z and a–z (case preserved), leaving punctuation and digits untouched."
      category="encoder"
      onReset={() => {
        setInput("");
        setShift(13);
      }}
      onLoadExample={() => setInput("Hello, DevToolbox! ROT13 is fun.")}
    >
      <div className="space-y-4">
        <Pane title="Shift Settings">
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-40">
              <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5">
                Shift
              </label>
              <NumberInput
                value={shift}
                onChange={(e) => setShift(Number(e.target.value))}
                min={0}
                max={25}
              />
            </div>
            <button
              onClick={() => setShift(13)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                shift === 13
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700"
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              ROT13
            </button>
            <p className="text-[11px] text-neutral-400">
              A shift of 13 is ROT13 — applying it twice returns the original text.
            </p>
          </div>
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Plain Text
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              placeholder="Enter text to rotate..."
            />
          </div>

          <CodeOutput
            value={output}
            filename="cipher.txt"
            label={`Shifted by ${shift}`}
            emptyPlaceholder="Enter text above to see the result."
          />
        </div>
      </div>
    </ToolLayout>
  );
}