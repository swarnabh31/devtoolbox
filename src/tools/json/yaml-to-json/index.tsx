import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, PrimaryButton, CodeOutput } from "../../../components/shared/kit";
import { yamlToJson } from "./logic";
import type { ConvertResult } from "./logic";

const SAMPLE = `name: DevToolbox
version: 1.0.0
features:
  - json minifier
  - yaml convert
  - path eval
meta:
  license: MIT
  count: 102`;

export default function YamlToJsonTool() {
  const [input, setInput] = useState(SAMPLE);
  const [result, setResult] = useState<ConvertResult | null>(null);

  const handleConvert = () => setResult(yamlToJson(input));

  return (
    <ToolLayout
      toolId="yaml-to-json"
      title="YAML to JSON"
      description="Parse YAML configuration files into beautifully formatted JSON with precise line-level error reporting."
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
              YAML Input
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={16}
              placeholder="Paste YAML configuration here..."
            />
            <PrimaryButton onClick={handleConvert}>Convert to JSON</PrimaryButton>
            {result && !result.success && (
              <p className="text-[11px] font-mono text-red-500">{result.error}</p>
            )}
          </div>

          <CodeOutput
            value={result?.success ? result.output : ""}
            filename="output.json"
            label="JSON Output"
            emptyPlaceholder={result?.error ? `Parsing failed: ${result.error}` : "Press Convert to generate JSON."}
          />
        </div>
      </div>
    </ToolLayout>
  );
}