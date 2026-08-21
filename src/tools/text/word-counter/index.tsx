import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CopyButton } from "../../../components/shared/CopyButton";
import { calculateTextStats } from "./logic";

export default function WordCounterTool() {
  const [text, setText] = useState(
    "DevToolbox provides 100+ offline developer utilities. Write or paste text here to see real-time word count, paragraph breakdown, character length, and estimated reading time statistics."
  );

  const stats = calculateTextStats(text);

  return (
    <ToolLayout
      toolId="word-counter"
      title="Word & Character Counter"
      description="Calculate total words, characters with/without spaces, sentences, paragraphs, and estimated reading duration."
      category="text"
      onReset={() => setText("")}
      onLoadExample={() =>
        setText(
          "Fast, offline-first client browser tools designed for engineers, content creators, and developers worldwide."
        )
      }
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.words}</p>
          <p className="text-xs text-neutral-500 font-medium mt-1">Words</p>
        </div>
        <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.characters}</p>
          <p className="text-xs text-neutral-500 font-medium mt-1">Characters</p>
        </div>
        <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.sentences}</p>
          <p className="text-xs text-neutral-500 font-medium mt-1">Sentences</p>
        </div>
        <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.readingTimeMinutes}m</p>
          <p className="text-xs text-neutral-500 font-medium mt-1">Est. Read Time</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-neutral-700 dark:text-neutral-300 uppercase tracking-wider">
            Input Text
          </label>
          <CopyButton value={text} label="Copy Text" />
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste text here..."
          rows={12}
          className="w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-sm font-sans focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white resize-y"
        />
      </div>
    </ToolLayout>
  );
}
