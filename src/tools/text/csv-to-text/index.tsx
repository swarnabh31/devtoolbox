import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextArea,
  CodeOutput,
  SelectInput,
  ToggleInput,
  Pane,
  Field,
  StatCard,
} from "../../../components/shared/kit";
import { formatCsv } from "./logic";
import type { CsvStyle } from "./logic";

const SAMPLE = `name,role,city
Ada Lovelace,Mathematician,"London, UK"
Grace Hopper,Admiral,New York
"Torvalds, Linus",Engineer,Helsinki`;

export default function CsvToTextTool() {
  const [input, setInput] = useState(SAMPLE);
  const [style, setStyle] = useState<CsvStyle>("bulleted");
  const [hasHeader, setHasHeader] = useState(true);

  const result = formatCsv(input, style, hasHeader);

  return (
    <ToolLayout
      toolId="csv-to-text"
      title="CSV to Text"
      description="Format CSV rows into custom delimited text layouts or bulleted lists."
      category="text"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <Pane title="Format Options">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Output Style">
              <SelectInput
                value={style}
                onChange={(v) => setStyle(v as CsvStyle)}
                options={[
                  { value: "bulleted", label: "Bulleted List" },
                  { value: "tab", label: "Tab-Separated" },
                  { value: "semicolon", label: "Semicolon" },
                  { value: "keyvalue", label: "Key: Value" },
                ]}
              />
            </Field>
            <div className="pt-2">
              <ToggleInput
                label="First row is header"
                hint="Exclude it from the data"
                checked={hasHeader}
                onChange={setHasHeader}
              />
            </div>
          </div>
        </Pane>

        {result.rows === 0 && input.trim() && (
          <p className="text-[11px] font-mono text-red-500">
            No CSV data found. Check your delimiters and quotes.
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              CSV Input
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              placeholder='Paste CSV data, e.g. "name,age\nAda,36"'
            />
          </div>
          <CodeOutput
            value={result.output}
            filename="csv-output.txt"
            label="Formatted Output"
            emptyPlaceholder="Paste CSV data above to format it."
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Data Rows"
            value={result.rows}
            accent="text-blue-600 dark:text-blue-400"
          />
          <StatCard
            label="Columns"
            value={result.columns}
            accent="text-emerald-600 dark:text-emerald-400"
          />
        </div>
      </div>
    </ToolLayout>
  );
}