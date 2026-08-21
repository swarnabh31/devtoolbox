import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, CodeOutput, ToggleInput, StatCard, Pane } from "../../../components/shared/kit";
import { removeEmptyLines } from "./logic";

const SAMPLE = "first line\n\n   \nsecond line\n\t\nthird line\n\n\nfourth line";

export default function RemoveEmptyLinesTool() {
  const [input, setInput] = useState(
    "Line one\n\nLine two\n   \n\t\nLine three\n\nLine four"
  );
  const [removeWhitespaceOnly, setRemoveWhitespaceOnly] = useState(true);

  const result = removeEmptyLines(input, removeWhitespaceOnly);
  const totalLines = input ? input.split(/\r?\n/).length : 0;

  return (
    <ToolLayout
      toolId="remove-empty-lines"
      title="Remove Empty Lines"
      description="Strip out empty or whitespace-only lines from text documents."
      category="text"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <Pane title="Options">
          <ToggleInput
            label="Remove whitespace-only lines"
            hint="Lines containing only spaces or tabs are removed"
            checked={removeWhitespaceOnly}
            onChange={setRemoveWhitespaceOnly}
          />
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Input Text
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              placeholder="Paste text with empty lines..."
            />
          </div>
          <CodeOutput
            value={result.output}
            filename="no-empty-lines.txt"
            label="Cleaned Output"
            emptyPlaceholder="Paste text above to remove empty lines."
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Input Lines" value={totalLines} />
          <StatCard
            label="Removed"
            value={result.removed}
            accent="text-emerald-600 dark:text-emerald-400"
          />
          <StatCard
            label="Remaining"
            value={totalLines - result.removed}
            accent="text-blue-600 dark:text-blue-400"
          />
        </div>
      </div>
    </ToolLayout>
  );
}