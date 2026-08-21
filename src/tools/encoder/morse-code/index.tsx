import React, { useMemo, useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, RadioGroup, CodeOutput, Pane } from "../../../components/shared/kit";
import { morseEncode, morseDecode, MORSE_TABLE } from "./logic";

export default function MorseCodeTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("SOS DevToolbox");

  const result = useMemo(
    () => (mode === "encode" ? morseEncode(input) : morseDecode(input)),
    [mode, input]
  );

  const reference = Object.entries(MORSE_TABLE).filter(([ch]) => /[A-Z0-9]/.test(ch));

  return (
    <ToolLayout
      toolId="morse-code"
      title="Morse Code Translator"
      description="Translate text to dots and dashes and decode morse signals — letters separated by spaces, words by /, with full A–Z, 0–9, and punctuation support."
      category="encoder"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(mode === "encode" ? "SOS DevToolbox" : "... --- ... / -.. . ...-")}
    >
      <div className="space-y-4">
        <Pane title="Mode">
          <RadioGroup
            name="morse-mode"
            value={mode}
            onChange={(v) => setMode(v as "encode" | "decode")}
            options={[
              { value: "encode", label: "Text → Morse" },
              { value: "decode", label: "Morse → Text" },
            ]}
          />
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              {mode === "encode" ? "Plain Text" : "Morse Signal"}
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={10}
              placeholder={
                mode === "encode" ? "Enter text to translate..." : 'Enter morse like "... --- ... / ..."'
              }
            />
            {result.unknown.length > 0 && (
              <p className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
                {mode === "encode"
                  ? `Skipped unsupported characters: ${result.unknown.join(" ")}`
                  : `Unknown morse codes rendered as "?": ${result.unknown.join(" ")}`}
              </p>
            )}
          </div>

          <CodeOutput
            value={result.output}
            filename={mode === "encode" ? "morse.txt" : "decoded.txt"}
            label={mode === "encode" ? "Morse Output" : "Decoded Text"}
            emptyPlaceholder="Enter input above to see the result."
          />
        </div>

        <details className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
          <summary className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 cursor-pointer">
            Reference Table
          </summary>
          <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1.5">
            {reference.map(([ch, code]) => (
              <div
                key={ch}
                className="px-2 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-center"
              >
                <span className="text-xs font-bold text-neutral-700 dark:text-neutral-200">{ch}</span>
                <span className="block text-[10px] font-mono text-blue-600 dark:text-blue-400">{code}</span>
              </div>
            ))}
          </div>
        </details>
      </div>
    </ToolLayout>
  );
}