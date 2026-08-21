import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, StatCard, Pane } from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { diffLines } from "./logic";

const ORIGINAL = `const add = (a, b) => {
  return a + b;
};

console.log(add(2, 3));`;

const CHANGED = `const add = (a, b) => {
  return a + b + 1;
};

const sub = (a, b) => a - b;

console.log(add(2, 3));
console.log(sub(5, 2));`;

export default function TextDiffTool() {
  const [original, setOriginal] = useState(ORIGINAL);
  const [changed, setChanged] = useState(CHANGED);

  const result = diffLines(original, changed);

  const copyValue = result.lines
    .map((l) => `${l.type === "added" ? "+ " : l.type === "removed" ? "- " : "  "}${l.line}`)
    .join("\n");

  const lineClass = (type: string) => {
    if (type === "added")
      return "bg-emerald-500/10 text-emerald-300";
    if (type === "removed")
      return "bg-red-500/10 text-red-400";
    return "text-neutral-400";
  };

  return (
    <ToolLayout
      toolId="text-diff"
      title="Text Diff"
      description="Compare two text snippets side by side with line-by-line diff highlighting."
      category="text"
      onReset={() => {
        setOriginal("");
        setChanged("");
      }}
      onLoadExample={() => {
        setOriginal(ORIGINAL);
        setChanged(CHANGED);
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Original
            </label>
            <TextArea
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
              rows={10}
              placeholder="Original text..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Changed
            </label>
            <TextArea
              value={changed}
              onChange={(e) => setChanged(e.target.value)}
              rows={10}
              placeholder="Changed text..."
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <StatCard
            label="Added"
            value={result.added}
            accent="text-emerald-600 dark:text-emerald-400"
          />
          <StatCard
            label="Removed"
            value={result.removed}
            accent="text-red-500"
          />
          <StatCard
            label="Unchanged"
            value={result.unchanged}
            accent="text-neutral-600 dark:text-neutral-300"
          />
        </div>

        <Pane
          title="Line Diff"
          actions={<CopyButton value={copyValue} />}
        >
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-h-[480px] overflow-auto font-mono text-xs leading-relaxed">
            {result.lines.length === 0 ? (
              <p className="p-4 text-neutral-500">No lines to compare.</p>
            ) : (
              result.lines.map((l, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-2 px-3 py-0.5 border-b border-neutral-800/40 ${lineClass(l.type)}`}
                >
                  <span className="w-10 shrink-0 text-right text-neutral-600 select-none">
                    {l.lineNumber}
                  </span>
                  <span className="w-3 shrink-0 select-none">
                    {l.type === "added" ? "+" : l.type === "removed" ? "-" : " "}
                  </span>
                  <span className="whitespace-pre-wrap break-all">
                    {l.line || "\u00a0"}
                  </span>
                </div>
              ))
            )}
          </div>
        </Pane>
      </div>
    </ToolLayout>
  );
}