import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextArea,
  CodeOutput,
  SelectInput,
  RadioGroup,
  ToggleInput,
  Pane,
  Field,
  StatCard,
} from "../../../components/shared/kit";
import { sortLines } from "./logic";
import type { SortOptions, SortMode, SortDirection } from "./logic";

const SAMPLE = "banana\nApple\n12\ncherry\n2\nbanana\n100\na1\napple";

export default function SortLinesTool() {
  const [input, setInput] = useState(SAMPLE);
  const [opts, setOpts] = useState<SortOptions>({
    mode: "alphabetical",
    direction: "asc",
    caseInsensitive: true,
    removeDuplicates: false,
  });

  const output = sortLines(input, opts);

  return (
    <ToolLayout
      toolId="sort-lines"
      title="Sort Lines"
      description="Sort lines alphabetically, numerically, by length, or randomly in ascending/descending order."
      category="text"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <Pane title="Sort Options">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Mode">
              <SelectInput
                value={opts.mode}
                onChange={(v) => setOpts((o) => ({ ...o, mode: v as SortMode }))}
                options={[
                  { value: "alphabetical", label: "Alphabetical" },
                  { value: "natural", label: "Natural (a1, a2, a10)" },
                  { value: "numeric", label: "Numeric" },
                  { value: "length", label: "Line Length" },
                  { value: "reverse", label: "Reverse" },
                  { value: "random", label: "Random" },
                ]}
              />
            </Field>
            <Field label="Direction">
              <RadioGroup
                name="sort-dir"
                value={opts.direction}
                onChange={(v) => setOpts((o) => ({ ...o, direction: v as SortDirection }))}
                options={[
                  { value: "asc", label: "Ascending" },
                  { value: "desc", label: "Descending" },
                ]}
              />
            </Field>
            <ToggleInput
              label="Case insensitive"
              checked={opts.caseInsensitive}
              onChange={(v) => setOpts((o) => ({ ...o, caseInsensitive: v }))}
            />
            <ToggleInput
              label="Remove duplicates"
              checked={opts.removeDuplicates}
              onChange={(v) => setOpts((o) => ({ ...o, removeDuplicates: v }))}
            />
          </div>
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Input Lines
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              placeholder="Paste lines of text..."
            />
          </div>
          <CodeOutput
            value={output.join("\n")}
            filename="sorted-lines.txt"
            label="Sorted Output"
            emptyPlaceholder="Paste lines above to sort them."
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Lines" value={output.length} accent="text-blue-600 dark:text-blue-400" />
          <StatCard
            label="Duplicates Removed"
            value={
              opts.removeDuplicates
                ? Math.max(0, input.split(/\r?\n/).length - output.length)
                : 0
            }
            accent="text-emerald-600 dark:text-emerald-400"
          />
        </div>
      </div>
    </ToolLayout>
  );
}