import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextArea,
  CodeOutput,
  CheckInput,
  StatCard,
  Pane,
} from "../../../components/shared/kit";
import { trimLines } from "./logic";
import type { TrimOptions } from "./logic";

const SAMPLE = "  hello   world  \n   indented line   \n\t\ttabbed\n\n   spaced   out   \nnochange";

export default function TrimLinesTool() {
  const [input, setInput] = useState(SAMPLE);
  const [opts, setOpts] = useState<TrimOptions>({
    trimLeading: true,
    trimTrailing: true,
    collapseInner: false,
    removeEmpty: false,
  });

  const result = trimLines(input, opts);
  const totalLines = input ? input.split("\n").length : 0;

  return (
    <ToolLayout
      toolId="trim-lines"
      title="Trim Lines"
      description="Remove leading, trailing, or extra whitespace from every line of text."
      category="text"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <Pane title="Options">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CheckInput
              label="Trim leading whitespace"
              checked={opts.trimLeading}
              onChange={(v) => setOpts((o) => ({ ...o, trimLeading: v }))}
            />
            <CheckInput
              label="Trim trailing whitespace"
              checked={opts.trimTrailing}
              onChange={(v) => setOpts((o) => ({ ...o, trimTrailing: v }))}
            />
            <CheckInput
              label="Collapse inner whitespace"
              hint="Replace multiple spaces with a single space"
              checked={opts.collapseInner}
              onChange={(v) => setOpts((o) => ({ ...o, collapseInner: v }))}
            />
            <CheckInput
              label="Remove empty lines"
              checked={opts.removeEmpty}
              onChange={(v) => setOpts((o) => ({ ...o, removeEmpty: v }))}
            />
          </div>
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Input Text
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={10}
              placeholder="Paste text with extra whitespace..."
            />
          </div>
          <CodeOutput
            value={result.output}
            filename="trimmed.txt"
            label="Trimmed Output"
            emptyPlaceholder="Paste text above to trim whitespace."
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Lines" value={totalLines} />
          <StatCard
            label="Lines Changed"
            value={result.changedLines}
            accent="text-emerald-600 dark:text-emerald-400"
          />
          <StatCard
            label="Output Lines"
            value={result.output ? result.output.split("\n").length : 0}
            accent="text-blue-600 dark:text-blue-400"
          />
        </div>
      </div>
    </ToolLayout>
  );
}