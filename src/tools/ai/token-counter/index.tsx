import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CopyButton } from "../../../components/shared/CopyButton";
import { estimateTokens } from "./logic";

export default function TokenCounterTool() {
  const [text, setText] = useState(
    "DevToolbox is an open-source client-side developer utility suite bundling 100+ offline tools."
  );

  const stats = estimateTokens(text);

  return (
    <ToolLayout
      toolId="token-counter"
      title="LLM Token Counter & Cost Estimator"
      description="Estimate token counts and API input costs across Gemini, OpenAI, and Claude models."
      category="ai"
      onReset={() => setText("")}
      onLoadExample={() =>
        setText(
          "Explain quantum computing in simple terms with two analogies suitable for high school students."
        )
      }
    >
      <div className="space-y-6">
        {/* Stat badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              ~{stats.estimatedTokens}
            </p>
            <p className="text-xs text-neutral-500 font-medium mt-1">Est. Tokens</p>
          </div>
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {stats.characterCount}
            </p>
            <p className="text-xs text-neutral-500 font-medium mt-1">Characters</p>
          </div>
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {stats.wordCount}
            </p>
            <p className="text-xs text-neutral-500 font-medium mt-1">Words</p>
          </div>
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              ${stats.estimatedCostGeminiFlash.toFixed(6)}
            </p>
            <p className="text-xs text-neutral-500 font-medium mt-1">Gemini Flash Cost</p>
          </div>
        </div>

        {/* Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Prompt Text
            </label>
            <CopyButton value={text} />
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            placeholder="Type or paste prompt text here..."
            className="w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
          />
        </div>

        {/* Cost breakdown */}
        <div className="p-4 bg-neutral-100 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Estimated Input Cost Comparison (per 1M tokens)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-white dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800 flex justify-between items-center">
              <span className="font-semibold text-neutral-700 dark:text-neutral-300">Gemini 2.5 Flash</span>
              <span className="font-mono text-emerald-500 font-bold">${stats.estimatedCostGeminiFlash.toFixed(6)}</span>
            </div>
            <div className="p-3 bg-white dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800 flex justify-between items-center">
              <span className="font-semibold text-neutral-700 dark:text-neutral-300">GPT-4o</span>
              <span className="font-mono text-blue-500 font-bold">${stats.estimatedCostGpt4o.toFixed(6)}</span>
            </div>
            <div className="p-3 bg-white dark:bg-neutral-950 rounded-xl border border-neutral-200 dark:border-neutral-800 flex justify-between items-center">
              <span className="font-semibold text-neutral-700 dark:text-neutral-300">Claude 3.5 Sonnet</span>
              <span className="font-mono text-purple-500 font-bold">${stats.estimatedCostClaudeSonnet.toFixed(6)}</span>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
