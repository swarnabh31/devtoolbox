import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, StatCard } from "../../../components/shared/kit";
import { marked } from "marked";
import { sanitizeHtml, countMarkdownStats, SAMPLE_MARKDOWN } from "./logic";

const PREVIEW_CLASSES =
  "text-sm leading-relaxed text-neutral-900 dark:text-white " +
  "[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mt-4 [&_h1]:mb-2 " +
  "[&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 " +
  "[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1.5 " +
  "[&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-0.5 " +
  "[&_blockquote]:border-l-4 [&_blockquote]:border-neutral-300 dark:[&_blockquote]:border-neutral-700 [&_blockquote]:pl-4 [&_blockquote]:text-neutral-500 dark:[&_blockquote]:text-neutral-400 [&_blockquote]:my-3 " +
  "[&_a]:text-blue-600 dark:[&_a]:text-blue-400 [&_a]:underline " +
  "[&_code]:bg-neutral-200 dark:[&_code]:bg-neutral-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-[13px] " +
  "[&_pre]:bg-neutral-900 [&_pre]:text-neutral-100 [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre_code]:bg-transparent [&_pre_code]:p-0 " +
  "[&_img]:max-w-full [&_hr]:border-neutral-300 dark:[&_hr]:border-neutral-700 my-4 [&_table]:border-collapse [&_th]:border [&_td]:border [&_th]:px-2 [&_td]:px-2 [&_th]:py-1 [&_td]:py-1";

export default function MarkdownEditorTool() {
  const [input, setInput] = useState(SAMPLE_MARKDOWN);
  const [view, setView] = useState<"preview" | "html">("preview");

  const html = useMemo(() => sanitizeHtml(marked.parse(input) as string), [input]);
  const stats = useMemo(() => countMarkdownStats(input), [input]);

  return (
    <ToolLayout
      toolId="markdown-editor"
      title="Markdown Live Editor"
      description="Split-pane Markdown editor with instant live HTML rendering."
      category="markdown"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE_MARKDOWN)}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Words" value={stats.words} />
          <StatCard label="Characters" value={stats.chars} accent="text-neutral-700 dark:text-neutral-300" />
          <StatCard label="Lines" value={stats.lines} accent="text-emerald-600 dark:text-emerald-400" />
          <StatCard label="Paragraphs" value={stats.paragraphs} accent="text-amber-600 dark:text-amber-400" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Markdown Input
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={26}
              placeholder="Type Markdown here..."
              className="min-h-[540px]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Rendered Output
              </label>
              <div className="flex gap-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-1">
                {(["preview", "html"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setView(v)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                      view === v
                        ? "bg-blue-600 text-white"
                        : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl min-h-[540px] max-h-[640px] overflow-auto p-5">
              {view === "preview" ? (
                <div className={PREVIEW_CLASSES} dangerouslySetInnerHTML={{ __html: html }} />
              ) : (
                <pre className="text-xs font-mono text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap break-all">
                  {html}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}