import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, CodeOutput, ToggleInput, StatCard, Pane } from "../../../components/shared/kit";
import { dedupeLines } from "./logic";
import type { DedupeOptions } from "./logic";

const SAMPLE = "alpha\nbeta\nAlpha\ngamma\nbeta\n\nBETA\nomega\nbeta";

export default function RemoveDuplicateLinesTool() {
  const [input, setInput] = useState("banana\napple\nBanana\napple\ncherry\n\ncherry");
  const [opts, setOpts] = useState<DedupeOptions>({
    caseSensitive: false,
    trimWhitespace: false,
    sortResult: false,
    removeEmptyLines: true,
  });

  const result = dedupeLines(input, opts);
  const remaining = result.output ? result.output.split("\n").length : 0;

  return (
    <ToolLayout
      toolId="remove-duplicate-lines"
      title="Remove Duplicate Lines"
      description="Deduplicate text lines instantly with options for case sensitivity and whitespace trim."
      category="text"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <Pane title="Options">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ToggleInput
              label="Case sensitive"
              hint="Treat 'Alpha' and 'alpha' as different"
              checked={opts.caseSensitive}
              onChange={(v) => setOpts((o) => ({ ...o, caseSensitive: v }))}
            />
            <ToggleInput
              label="Trim whitespace"
              hint="Trim each line before comparing"
              checked={opts.trimWhitespace}
              onChange={(v) => setOpts((o) => ({ ...o, trimWhitespace: v }))}
            />
            <ToggleInput
              label="Sort result"
              checked={opts.sortResult}
              onChange={(v) => setOpts((o) => ({ ...o, sortResult: v }))}
            />
            <ToggleInput
              label="Remove empty lines"
              checked={opts.removeEmptyLines}
              onChange={(v) => setOpts((o) => ({ ...o, removeEmptyLines: v }))}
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
            value={result.output}
            filename="deduplicated.txt"
            label="Deduplicated Output"
            emptyPlaceholder="Paste some lines above to remove duplicates."
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Input Lines" value={result.totalLines} />
          <StatCard
            label="Duplicates Removed"
            value={result.duplicatesRemoved}
            accent="text-emerald-600 dark:text-emerald-400"
          />
          <StatCard
            label="Remaining Lines"
            value={remaining}
            accent="text-blue-600 dark:text-blue-400"
          />
        </div>
      </div>
    </ToolLayout>
  );
}