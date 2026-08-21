import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextArea,
  CodeOutput,
  CheckInput,
  StatCard,
  Pane,
} from "../../../components/shared/kit";
import { cleanText } from "./logic";
import type { CleanOptions } from "./logic";

const SAMPLE = `<p>Hello &amp; welcome!</p>\n\nWeird chars: \u0007\u001F \u{1F600}\u{2764}\uFE0F\n\n   spaced    out    text\n\nMultiple\n\n\n\nblank lines`;

export default function TextCleanerTool() {
  const [input, setInput] = useState(SAMPLE);
  const [opts, setOpts] = useState<CleanOptions>({
    htmlTags: true,
    controlChars: true,
    collapseWhitespace: true,
    emojiSymbols: true,
  });

  const result = cleanText(input, opts);

  return (
    <ToolLayout
      toolId="text-cleaner"
      title="Text Cleaner"
      description="Strip non-printable characters, HTML tags, and weird Unicode symbols."
      category="text"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <Pane title="Cleaning Options">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CheckInput
              label="Remove HTML tags"
              hint="Strip <tags> and markup"
              checked={opts.htmlTags}
              onChange={(v) => setOpts((o) => ({ ...o, htmlTags: v }))}
            />
            <CheckInput
              label="Remove control characters"
              hint="Non-printable chars like bell, backspace"
              checked={opts.controlChars}
              onChange={(v) => setOpts((o) => ({ ...o, controlChars: v }))}
            />
            <CheckInput
              label="Collapse whitespace"
              hint="Trim and normalize spaces and blank lines"
              checked={opts.collapseWhitespace}
              onChange={(v) => setOpts((o) => ({ ...o, collapseWhitespace: v }))}
            />
            <CheckInput
              label="Remove emoji & symbols"
              hint="Strip emoji and decorative Unicode symbols"
              checked={opts.emojiSymbols}
              onChange={(v) => setOpts((o) => ({ ...o, emojiSymbols: v }))}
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
              rows={12}
              placeholder="Paste dirty text..."
            />
          </div>
          <CodeOutput
            value={result.output}
            filename="cleaned.txt"
            label="Cleaned Output"
            emptyPlaceholder="Paste text above to clean it."
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Input Chars" value={input.length.toLocaleString()} />
          <StatCard
            label="Chars Removed"
            value={result.removedCount.toLocaleString()}
            accent="text-red-500"
          />
          <StatCard
            label="Output Chars"
            value={result.output.length.toLocaleString()}
            accent="text-emerald-600 dark:text-emerald-400"
          />
        </div>
      </div>
    </ToolLayout>
  );
}