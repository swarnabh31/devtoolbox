import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, PrimaryButton, StatCard, Pane } from "../../../components/shared/kit";
import { Plus, Minus, ArrowRight } from "lucide-react";
import { diffJson } from "./logic";
import type { JsonDiffResult, DiffEntry } from "./logic";

const SAMPLE_A = `{
  "name": "DevToolbox",
  "version": "1.0.0",
  "features": ["json", "crypto"]
}`;

const SAMPLE_B = `{
  "name": "DevToolbox",
  "version": "1.1.0",
  "features": ["json", "crypto", "encoder"],
  "license": "MIT"
}`;

const DiffItem: React.FC<{ entry: DiffEntry; accent: string }> = ({ entry, accent }) => {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5 border-b border-neutral-200/60 dark:border-neutral-800/60 last:border-0">
      <span className={`font-mono text-xs ${accent}`}>{entry.path}</span>
      <span className="font-mono text-[11px] text-neutral-600 dark:text-neutral-300 text-right break-all">
        {entry.kind === "added" && <span className="text-emerald-600 dark:text-emerald-400">+ {entry.to}</span>}
        {entry.kind === "removed" && <span className="text-red-600 dark:text-red-400">- {entry.from}</span>}
        {entry.kind === "changed" && (
          <span>
            <span className="text-red-500 line-through">{entry.from}</span>
            <ArrowRight className="inline w-3 h-3 mx-1 text-neutral-400" />
            <span className="text-emerald-600 dark:text-emerald-400">{entry.to}</span>
          </span>
        )}
      </span>
    </div>
  );
}

export default function JsonDiffTool() {
  const [inputA, setInputA] = useState(SAMPLE_A);
  const [inputB, setInputB] = useState(SAMPLE_B);
  const [result, setResult] = useState<JsonDiffResult | null>(null);

  const handleCompare = () => setResult(diffJson(inputA, inputB));
  const total = result ? result.addedCount + result.removedCount + result.changedCount : 0;

  return (
    <ToolLayout
      toolId="json-diff"
      title="JSON Diff"
      description="Side-by-side structured comparison of two JSON objects with path-based add, remove, and change listings."
      category="json"
      onReset={() => {
        setInputA("");
        setInputB("");
        setResult(null);
      }}
      onLoadExample={() => {
        setInputA(SAMPLE_A);
        setInputB(SAMPLE_B);
        setResult(null);
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              JSON A (base)
            </label>
            <TextArea
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              rows={12}
              placeholder="Paste original JSON here..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              JSON B (changed)
            </label>
            <TextArea
              value={inputB}
              onChange={(e) => setInputB(e.target.value)}
              rows={12}
              placeholder="Paste modified JSON here..."
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <PrimaryButton onClick={handleCompare}>
            <Plus className="w-3.5 h-3.5" />
            Compare
          </PrimaryButton>
        </div>

        {result?.error && <p className="text-[11px] font-mono text-red-500">{result.error}</p>}

        {result && !result.error && (
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Added" value={result.addedCount} accent="text-emerald-600 dark:text-emerald-400" />
            <StatCard label="Removed" value={result.removedCount} accent="text-red-600 dark:text-red-400" />
            <StatCard label="Changed" value={result.changedCount} accent="text-amber-600 dark:text-amber-400" />
          </div>
        )}

        {result && !result.error && total === 0 && (
          <div className="p-4 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-sm text-neutral-500">
            The two JSON documents are identical.
          </div>
        )}

        {result && !result.error && total > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Pane title="Added Paths">
              {result.added.length === 0 && <p className="text-xs text-neutral-400">None</p>}
              <div className="space-y-0">
                {result.added.map((entry, i) => (
                  <DiffItem key={i} entry={entry} accent="text-emerald-600 dark:text-emerald-400" />
                ))}
              </div>
            </Pane>
            <Pane title="Removed Paths">
              {result.removed.length === 0 && <p className="text-xs text-neutral-400">None</p>}
              <div className="space-y-0">
                {result.removed.map((entry, i) => (
                  <DiffItem key={i} entry={entry} accent="text-red-600 dark:text-red-400" />
                ))}
              </div>
            </Pane>
            <Pane title="Changed Paths">
              {result.changed.length === 0 && <p className="text-xs text-neutral-400">None</p>}
              <div className="space-y-0">
                {result.changed.map((entry, i) => (
                  <DiffItem key={i} entry={entry} accent="text-amber-600 dark:text-amber-400" />
                ))}
              </div>
            </Pane>
          </div>
        )}

        {!result && (
          <p className="text-xs text-neutral-400">
            <Minus className="inline w-3 h-3" /> Press Compare to run a structured diff.
          </p>
        )}
      </div>
    </ToolLayout>
  );
}