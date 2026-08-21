import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, PrimaryButton, CheckInput, CodeOutput } from "../../../components/shared/kit";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { validateJson } from "./logic";
import type { JsonValidationResult } from "./logic";

const SAMPLE = `{
  "name": "DevToolbox",
  "version": "1.0.0",
  "features": ["json", "crypto", "encoder"],
  "meta": { "license": "MIT" }
}`;

export default function JsonValidatorTool() {
  const [input, setInput] = useState(SAMPLE);
  const [result, setResult] = useState<JsonValidationResult | null>(null);
  const [showPretty, setShowPretty] = useState(true);

  const handleValidate = () => setResult(validateJson(input));

  return (
    <ToolLayout
      toolId="json-validator"
      title="JSON Validator"
      description="Verify JSON syntax and display the exact line and column for syntax errors, with an optional pretty-print view."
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
              JSON to Validate
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={16}
              placeholder='Paste JSON here, e.g. {"name": "dev"}'
            />
            <PrimaryButton onClick={handleValidate}>Validate</PrimaryButton>
          </div>

          <div className="space-y-3">
            {result &&
              (result.success ? (
                <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold">Valid JSON</p>
                    <p className="text-xs">Parsed successfully — no syntax errors.</p>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-600 dark:text-red-400">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm font-bold">Syntax Error</p>
                  </div>
                  <p className="mt-2 text-[11px] font-mono break-all">{result.error}</p>
                  {result.line !== undefined && result.column !== undefined && (
                    <p className="mt-1 text-xs font-mono">
                      Line {result.line}, Column {result.column}
                    </p>
                  )}
                </div>
              ))}

            <CheckInput
              label="Pretty-print output"
              checked={showPretty}
              onChange={setShowPretty}
              hint="Indent the parsed JSON by 2 spaces."
            />

            <CodeOutput
              value={result?.success && showPretty ? result.pretty : ""}
              filename="validated.json"
              label="Parsed Output"
              emptyPlaceholder="Run Validate to see the parsed result."
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
