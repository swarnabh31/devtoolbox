import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, StatCard, Pane } from "../../../components/shared/kit";
import { sentenceStats } from "./logic";

const SAMPLE = `Dr. Smith went to the store. He bought apples, oranges, and bananas. Did he remember the milk?

Mr. Johnson lives on St. George Street. His address is 12 Main St., near the park.

The conference runs from approx. 9 a.m. to 5 p.m. daily. Please arrive early!`;

export default function SentenceCounterTool() {
  const [input, setInput] = useState(SAMPLE);
  const stats = sentenceStats(input);

  return (
    <ToolLayout
      toolId="sentence-counter"
      title="Sentence Counter"
      description="Count sentences with abbreviation guard and paragraph breakdown."
      category="text"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Input Text
          </label>
          <TextArea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={12}
            placeholder="Paste text to count sentences..."
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            label="Sentences"
            value={stats.sentenceCount}
            accent="text-blue-600 dark:text-blue-400"
          />
          <StatCard
            label="Paragraphs"
            value={stats.paragraphCount}
            accent="text-purple-600 dark:text-purple-400"
          />
          <StatCard label="Words" value={stats.wordCount} />
          <StatCard
            label="Avg Words / Sentence"
            value={stats.avgSentenceLength}
            accent="text-emerald-600 dark:text-emerald-400"
          />
        </div>

        <Pane title={`Detected Sentences (${stats.sentenceCount})`}>
          {stats.sentences.length === 0 ? (
            <p className="text-xs text-neutral-400">No sentences detected.</p>
          ) : (
            <div className="space-y-2">
              {stats.sentences.map((s, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-xl border border-neutral-200 dark:border-neutral-800 p-3"
                >
                  <span className="w-6 h-6 shrink-0 flex items-center justify-center rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[11px] font-mono font-bold">
                    {i + 1}
                  </span>
                  <p className="text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed">
                    {s}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Pane>
      </div>
    </ToolLayout>
  );
}