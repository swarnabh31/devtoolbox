import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, StatCard, Pane } from "../../../components/shared/kit";
import { analyzeText } from "./logic";

const SAMPLE = `The quick brown fox jumps over the lazy dog. Meanwhile, the dog dreams of chasing rabbits across the meadow. This is a fairly simple example to analyze for word frequency and readability statistics.`;

export default function TextStatisticsTool() {
  const [input, setInput] = useState(SAMPLE);
  const stats = analyzeText(input);

  const maxCount = stats.topWords[0]?.count ?? 1;

  return (
    <ToolLayout
      toolId="text-statistics"
      title="Text Statistics"
      description="Deep text analysis including word frequency, average word length, and complexity."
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
            rows={10}
            placeholder="Paste text to analyze..."
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Total Words" value={stats.totalWords} accent="text-blue-600 dark:text-blue-400" />
          <StatCard label="Unique Words" value={stats.uniqueWords} accent="text-purple-600 dark:text-purple-400" />
          <StatCard label="Avg Word Length" value={stats.avgWordLength} accent="text-emerald-600 dark:text-emerald-400" />
          <StatCard label="Characters" value={stats.totalCharacters.toLocaleString()} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Longest Word" value={<span className="text-sm break-all">{stats.longestWord || "—"}</span>} accent="text-amber-600 dark:text-amber-400" />
          <StatCard label="Shortest Word" value={<span className="text-sm">{stats.shortestWord || "—"}</span>} accent="text-cyan-600 dark:text-cyan-400" />
          <StatCard label="Sentences" value={stats.sentenceCount} />
          <StatCard label="Avg Sentence Length" value={stats.avgSentenceLength} accent="text-rose-600 dark:text-rose-400" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Pane title="Top 10 Word Frequency">
            {stats.topWords.length === 0 ? (
              <p className="text-xs text-neutral-400">No words found.</p>
            ) : (
              <div className="space-y-2">
                {stats.topWords.map((w) => (
                  <div key={w.word} className="flex items-center gap-3">
                    <span className="w-28 shrink-0 font-mono text-xs text-neutral-700 dark:text-neutral-300 truncate">
                      {w.word}
                    </span>
                    <div className="flex-1 h-3 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-500"
                        style={{ width: `${(w.count / maxCount) * 100}%` }}
                      />
                    </div>
                    <span className="w-8 shrink-0 text-right font-mono text-xs text-neutral-500">
                      {w.count}
                    </span>
                    <span className="w-10 shrink-0 text-right font-mono text-[10px] text-neutral-400">
                      {w.percent}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Pane>

          <Pane title="Readability (Flesch Reading Ease)">
            <div className="flex items-center gap-4">
              <div className="relative w-28 h-28">
                <svg viewBox="0 0 120 120" className="w-28 h-28 -rotate-90">
                  <circle cx="60" cy="60" r="50" fill="none" strokeWidth="12" className="stroke-neutral-200 dark:stroke-neutral-800" />
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${(stats.flesch / 100) * 314} 314`}
                    className="stroke-blue-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl font-bold text-neutral-900 dark:text-white">{stats.flesch}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">{stats.readingGrade}</p>
                <p className="text-[11px] text-neutral-400 max-w-xs">
                  Score of 60–70 is typical for everyday prose; 90+ is child-friendly; below 30 is academic.
                </p>
              </div>
            </div>
          </Pane>
        </div>
      </div>
    </ToolLayout>
  );
}