import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CopyButton } from "../../../components/shared/CopyButton";
import { formatPrompt } from "./logic";

export default function PromptFormatterTool() {
  const [rawPrompt, setRawPrompt] = useState(
    "Write a TypeScript function to parse CSV strings into objects and handle quoted commas."
  );

  const [options, setOptions] = useState({
    wrapXml: true,
    addSystemRole: true,
    addOutputFormat: true,
    addExamplesBlock: false,
  });

  const formatted = formatPrompt(rawPrompt, options);

  return (
    <ToolLayout
      toolId="prompt-formatter"
      title="AI Prompt Formatter & XML Structurer"
      description="Format raw LLM prompts into structured XML tags with system instructions, examples, and output specifications."
      category="ai"
      onReset={() => setRawPrompt("")}
      onLoadExample={() =>
        setRawPrompt("Summarize this technical article into 3 key takeaways with code examples.")
      }
    >
      <div className="space-y-6">
        {/* Formatting Options */}
        <div className="flex flex-wrap items-center gap-4 p-4 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-xs font-medium">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.addSystemRole}
              onChange={(e) => setOptions({ ...options, addSystemRole: e.target.checked })}
              className="rounded-md"
            />
            <span>Add System Role Block</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.wrapXml}
              onChange={(e) => setOptions({ ...options, wrapXml: e.target.checked })}
              className="rounded-md"
            />
            <span>Wrap Input in XML Tags</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.addExamplesBlock}
              onChange={(e) => setOptions({ ...options, addExamplesBlock: e.target.checked })}
              className="rounded-md"
            />
            <span>Add Few-Shot Examples Block</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={options.addOutputFormat}
              onChange={(e) => setOptions({ ...options, addOutputFormat: e.target.checked })}
              className="rounded-md"
            />
            <span>Add Output Specification Block</span>
          </label>
        </div>

        {/* Input & Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Raw Prompt Text
            </label>
            <textarea
              value={rawPrompt}
              onChange={(e) => setRawPrompt(e.target.value)}
              rows={14}
              placeholder="Enter your prompt instructions..."
              className="w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Structured Prompt Result
              </label>
              <CopyButton value={formatted} />
            </div>
            <textarea
              readOnly
              value={formatted}
              rows={14}
              className="w-full p-4 bg-neutral-900 text-emerald-400 border border-neutral-800 rounded-2xl font-mono text-xs focus:outline-hidden"
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
