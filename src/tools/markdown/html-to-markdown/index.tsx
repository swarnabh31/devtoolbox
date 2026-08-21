import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, CodeOutput, PrimaryButton, SecondaryButton, Pane, StatCard } from "../../../components/shared/kit";
import { htmlToMarkdown, SAMPLE_HTML } from "./logic";
import { ArrowDown } from "lucide-react";

export default function HtmlToMarkdownTool() {
  const [input, setInput] = useState(SAMPLE_HTML);
  const [output, setOutput] = useState(() => htmlToMarkdown(SAMPLE_HTML));

  const handleConvert = () => {
    setOutput(htmlToMarkdown(input));
  };

  return (
    <ToolLayout
      toolId="html-to-markdown"
      title="HTML to Markdown Converter"
      description="Convert HTML elements and pages back into clean Markdown."
      category="markdown"
      onReset={() => {
        setInput("");
        setOutput("");
      }}
      onLoadExample={() => {
        setInput(SAMPLE_HTML);
        setOutput(htmlToMarkdown(SAMPLE_HTML));
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Input Chars" value={input.length} accent="text-neutral-700 dark:text-neutral-300" />
          <StatCard label="Output Chars" value={output.length} accent="text-blue-600 dark:text-blue-400" />
          <StatCard
            label="Tags Handled"
            value={11}
            accent="text-amber-600 dark:text-amber-400"
            hint="headings, lists, tables, code, links…"
          />
          <StatCard label="Output Lines" value={output ? output.split("\n").length : 0} accent="text-emerald-600 dark:text-emerald-400" />
        </div>

        <Pane title="Convert">
          <PrimaryButton onClick={handleConvert} disabled={!input.trim()}>
            <ArrowDown className="w-3.5 h-3.5" />
            Convert to Markdown
          </PrimaryButton>
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              HTML Input
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={18}
              placeholder="Paste HTML markup here..."
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Markdown Preview
              </label>
              <SecondaryButton onClick={() => setInput(SAMPLE_HTML)}>Load Sample</SecondaryButton>
            </div>
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 min-h-[380px] overflow-auto text-sm text-neutral-900 dark:text-white whitespace-pre-wrap font-mono">
              {output || <span className="text-neutral-400">Converted Markdown will appear here.</span>}
            </div>
          </div>
        </div>

        <CodeOutput
          value={output}
          filename="output.md"
          label="Markdown Output"
          emptyPlaceholder="Convert some HTML to see the Markdown."
        />
      </div>
    </ToolLayout>
  );
}