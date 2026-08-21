import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, PrimaryButton, CodeOutput } from "../../../components/shared/kit";
import { unescapeJsonString } from "./logic";
import type { UnescapeResult } from "./logic";

const SAMPLE = `"He said \\"hello\\"\\nNew line here \\t and a tab\\u0020plus unicode"`;

export default function UnescapeJsonTool() {
  const [input, setInput] = useState(SAMPLE);
  const [result, setResult] = useState<UnescapeResult | null>(null);

  const handleDecode = () => setResult(unescapeJsonString(input));

  return (
    <ToolLayout
      toolId="unescape-json"
      title="Unescape JSON Strings"
      description="Convert escaped JSON string literals back into valid, readable JSON, handling escaped quotes, backslashes, and unicode sequences."
      category="json"
      onReset={() => {
        setInput("");
        setResult(null);
      }}
      onLoadExample={() => {
        setInput(SAMPLE);
        setResult(null);
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Escaped String Literal
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={10}
              placeholder={'Paste escaped text like "hello \\n world"...'}
            />
            <PrimaryButton onClick={handleDecode}>Decode</PrimaryButton>
            {result && !result.success && (
              <p className="text-[11px] font-mono text-red-500">{result.error}</p>
            )}
          </div>

          <CodeOutput
            value={result?.success ? result.output : ""}
            filename="unescaped.txt"
            label="Unescaped Result"
            emptyPlaceholder={
              result?.error ? "Unescaping failed — check the input above." : "Press Decode to convert the literal."
            }
          />
        </div>
      </div>
    </ToolLayout>
  );
}