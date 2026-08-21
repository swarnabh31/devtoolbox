import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, CodeOutput, RadioGroup, Pane, StatCard, SecondaryButton } from "../../../components/shared/kit";
import { Download, AlertCircle, CheckCircle2 } from "lucide-react";
import { transformJson } from "./logic";
import { downloadFile } from "../../../utils/download";

const SAMPLE = `{
  "name": "DevToolbox",
  "version": "1.0.0",
  "features": ["json minifier", "yaml convert", "path eval"],
  "meta": { "license": "MIT", "count": 102 }
}`;

export default function JsonMinifierTool() {
  const [input, setInput] = useState(SAMPLE);
  const [indent, setIndent] = useState(0);

  const result = transformJson(input, indent);
  const savedPercent = result.inputBytes > 0
    ? Math.round(((result.inputBytes - result.outputBytes) / result.inputBytes) * 100)
    : 0;

  return (
    <ToolLayout
      toolId="json-minifier"
      title="JSON Minifier"
      description="Compress JSON into a single dense line, or reformat with custom indentation, while measuring the byte savings."
      category="json"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <Pane title="Output Style">
          <RadioGroup
            name="json-style"
            value={String(indent)}
            onChange={(v) => setIndent(Number(v))}
            options={[
              { value: "0", label: "Minified (1 line)" },
              { value: "2", label: "Pretty 2 spaces" },
              { value: "4", label: "Pretty 4 spaces" },
            ]}
          />
        </Pane>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Input Size" value={`${result.inputBytes} B`} accent="text-neutral-700 dark:text-neutral-300" />
          <StatCard label="Output Size" value={`${result.outputBytes} B`} accent="text-blue-600 dark:text-blue-400" />
          <StatCard
            label="Saved"
            value={`${savedPercent}%`}
            accent="text-emerald-600 dark:text-emerald-400"
          />
          <StatCard
            label="Status"
            value={
              result.success ? (
                <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-500" />
              ) : (
                <AlertCircle className="w-6 h-6 mx-auto text-red-500" />
              )
            }
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Input JSON
              </label>
              <SecondaryButton onClick={() => downloadFile(input, "input.json", "application/json")}>
                <Download className="w-3.5 h-3.5" />
                Save Input
              </SecondaryButton>
            </div>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={14}
              placeholder="Paste unformatted JSON here..."
            />
            {result.error && (
              <p className="text-[11px] font-mono text-red-500">{result.error}</p>
            )}
          </div>

          <CodeOutput
            value={result.success ? result.output : ""}
            filename="minified.json"
            label="Transformed JSON"
            emptyPlaceholder={result.error ? `Syntax error: ${result.error}` : "Enter valid JSON to see the result."}
          />
        </div>
      </div>
    </ToolLayout>
  );
}