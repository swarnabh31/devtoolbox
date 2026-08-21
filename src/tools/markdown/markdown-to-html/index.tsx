import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, CodeOutput, ToggleInput, Pane, StatCard } from "../../../components/shared/kit";
import { markdownToHtml, SAMPLE_MARKDOWN } from "./logic";
import { CheckCircle2, AlertCircle } from "lucide-react";

export default function MarkdownToHtmlTool() {
  const [input, setInput] = useState(SAMPLE_MARKDOWN);
  const [gfm, setGfm] = useState(true);
  const [breaks, setBreaks] = useState(false);
  const [escapeHtml, setEscapeHtml] = useState(true);

  const result = useMemo(
    () => markdownToHtml(input, { gfm, breaks, escapeHtml }),
    [input, gfm, breaks, escapeHtml]
  );

  return (
    <ToolLayout
      toolId="markdown-to-html"
      title="Markdown to HTML Converter"
      description="Transform raw Markdown text into sanitized semantic HTML markup."
      category="markdown"
      onReset={() => {
        setInput("");
        setGfm(true);
        setBreaks(false);
        setEscapeHtml(true);
      }}
      onLoadExample={() => setInput(SAMPLE_MARKDOWN)}
    >
      <div className="space-y-4">
        <Pane title="Options">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ToggleInput label="GFM (tables, strikethrough, autolinks)" checked={gfm} onChange={setGfm} />
            <ToggleInput label="Breaks (soft line breaks)" checked={breaks} onChange={setBreaks} hint="Turns single newlines into <br>" />
            <ToggleInput label="Escape inline HTML" checked={escapeHtml} onChange={setEscapeHtml} hint="Escapes < > in source except code blocks" />
          </div>
        </Pane>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Status" value={result.success ? <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-500" /> : <AlertCircle className="w-6 h-6 mx-auto text-red-500" />} />
          <StatCard label="HTML Size" value={`${result.bytes} B`} accent="text-neutral-700 dark:text-neutral-300" />
          <StatCard label="Elements" value={result.elements} accent="text-blue-600 dark:text-blue-400" />
          <StatCard label="Input Chars" value={input.length} accent="text-amber-600 dark:text-amber-400" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Markdown Input
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={16}
              placeholder="Paste Markdown here..."
            />
            {result.error && <p className="text-[11px] font-mono text-red-500">{result.error}</p>}
          </div>

          <CodeOutput
            value={result.success ? result.html : ""}
            filename="output.html"
            label="HTML Output"
            emptyPlaceholder={result.error ? `Error: ${result.error}` : "Enter Markdown to see the HTML."}
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Live Preview
          </label>
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 min-h-[160px] overflow-auto text-sm text-neutral-900 dark:text-white [&_h1]:text-xl [&_h1]:font-bold [&_p]:my-2 [&_li]:list-disc [&_li]:ml-5 [&_code]:bg-neutral-200 dark:[&_code]:bg-neutral-800 [&_code]:px-1 [&_code]:rounded">
            {result.success ? (
              <div dangerouslySetInnerHTML={{ __html: result.html }} />
            ) : (
              <p className="text-neutral-400">Nothing to preview yet.</p>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}