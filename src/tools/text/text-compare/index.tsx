import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, StatCard, Pane } from "../../../components/shared/kit";
import { compareTexts } from "./logic";

const SAMPLE_A = "The quick brown fox jumps over the lazy dog. Foxes love to jump.";
const SAMPLE_B = "The quick brown fox leaps over the lazy dog. Foxes love to leap high.";

export default function TextCompareTool() {
  const [textA, setTextA] = useState(SAMPLE_A);
  const [textB, setTextB] = useState(SAMPLE_B);

  const result = compareTexts(textA, textB);

  return (
    <ToolLayout
      toolId="text-compare"
      title="Text Compare"
      description="Inspect character and word differences between two texts."
      category="text"
      onReset={() => {
        setTextA("");
        setTextB("");
      }}
      onLoadExample={() => {
        setTextA(SAMPLE_A);
        setTextB(SAMPLE_B);
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Text A
            </label>
            <TextArea
              value={textA}
              onChange={(e) => setTextA(e.target.value)}
              rows={8}
              placeholder="First text..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Text B
            </label>
            <TextArea
              value={textB}
              onChange={(e) => setTextB(e.target.value)}
              rows={8}
              placeholder="Second text..."
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            label="Similarity"
            value={`${result.jaccard}%`}
            accent="text-emerald-600 dark:text-emerald-400"
          />
          <StatCard
            label="Char Match"
            value={`${result.charSimilarity}%`}
            accent="text-blue-600 dark:text-blue-400"
          />
          <StatCard label="Edit Distance" value={result.levenshtein} accent="text-amber-600 dark:text-amber-400" />
          <StatCard label="Common Words" value={result.commonWords} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Pane title={`Only in Text A (${result.onlyInA.length})`}>
            {result.onlyInA.length === 0 ? (
              <p className="text-xs text-neutral-400">No unique words.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {result.onlyInA.map((w) => (
                  <span
                    key={w}
                    className="px-2 py-0.5 rounded-md bg-red-500/10 text-red-500 border border-red-500/20 font-mono text-xs"
                  >
                    {w}
                  </span>
                ))}
              </div>
            )}
          </Pane>
          <Pane title={`Only in Text B (${result.onlyInB.length})`}>
            {result.onlyInB.length === 0 ? (
              <p className="text-xs text-neutral-400">No unique words.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {result.onlyInB.map((w) => (
                  <span
                    key={w}
                    className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono text-xs"
                  >
                    {w}
                  </span>
                ))}
              </div>
            )}
          </Pane>
        </div>
      </div>
    </ToolLayout>
  );
}