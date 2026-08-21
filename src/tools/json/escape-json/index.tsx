import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, CheckInput, CodeOutput, Pane } from "../../../components/shared/kit";
import { escapeJsonString } from "./logic";
import type { EscapeOptions } from "./logic";

const DEFAULT_OPTIONS: EscapeOptions = {
  escapeDoubleQuotes: true,
  escapeSingleQuotes: true,
  escapeNewlines: true,
  escapeBackslashes: true,
};

export default function EscapeJsonTool() {
  const [input, setInput] = useState(`He said "hi"\nIt's a 'test' path: C:\\temp`);
  const [options, setOptions] = useState<EscapeOptions>(DEFAULT_OPTIONS);

  const output = useMemo(() => escapeJsonString(input, options), [input, options]);

  const setOption = (key: keyof EscapeOptions) => (checked: boolean) =>
    setOptions((prev) => ({ ...prev, [key]: checked }));

  return (
    <ToolLayout
      toolId="escape-json"
      title="Escape JSON Strings"
      description="Escape quotes, backslashes, and newlines for safely embedding JSON content inside code string literals."
      category="json"
      onReset={() => {
        setInput("");
        setOptions(DEFAULT_OPTIONS);
      }}
      onLoadExample={() => {
        setInput(`He said "hi"\nIt's a 'test' path: C:\\temp`);
        setOptions(DEFAULT_OPTIONS);
      }}
    >
      <div className="space-y-4">
        <Pane title="Escape Rules">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CheckInput
              label="Escape double quotes"
              checked={options.escapeDoubleQuotes}
              onChange={setOption("escapeDoubleQuotes")}
              hint="Escapes the double-quote character"
            />
            <CheckInput
              label="Escape single quotes"
              checked={options.escapeSingleQuotes}
              onChange={setOption("escapeSingleQuotes")}
              hint="Escapes the single-quote character"
            />
            <CheckInput
              label="Escape newlines & tabs"
              checked={options.escapeNewlines}
              onChange={setOption("escapeNewlines")}
              hint="Converts \\n, \\r, \\t, \\b, \\f"
            />
            <CheckInput
              label="Escape backslashes"
              checked={options.escapeBackslashes}
              onChange={setOption("escapeBackslashes")}
              hint="Doubles every backslash"
            />
          </div>
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Raw Text
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={10}
              placeholder="Paste text containing quotes and newlines..."
            />
          </div>

          <CodeOutput
            value={output}
            filename="escaped.txt"
            label="Escaped Output"
            emptyPlaceholder="Enter text above to see the escaped result."
          />
        </div>
      </div>
    </ToolLayout>
  );
}