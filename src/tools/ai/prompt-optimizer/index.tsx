import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextArea,
  Pane,
  CodeOutput,
  StatCard,
  PrimaryButton,
  SecondaryButton,
} from "../../../components/shared/kit";
import { Gauge, RefreshCw } from "lucide-react";
import { analyzePrompt, estimateTokens, type PromptAnalysis } from "./logic";

const SAMPLE_PROMPT =
  "Write a function to validate email addresses in JavaScript.";

function ScoreRing({ score }: { score: number }) {
  const r = 40;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - score / 100);
  const color =
    score >= 70 ? "#10b981" : score >= 40 ? "#f59e0b" : "#ef4444";
  return (
    <div className="relative w-28 h-28 mx-auto">
      <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="10" className="stroke-neutral-200 dark:stroke-neutral-700" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-3xl font-bold text-neutral-900 dark:text-white">{score}</span>
      </div>
    </div>
  );
}

function barColor(score: number): string {
  if (score >= 70) return "bg-emerald-500";
  if (score >= 40) return "bg-amber-500";
  return "bg-red-500";
}

export default function PromptOptimizerTool() {
  const [prompt, setPrompt] = useState(SAMPLE_PROMPT);
  const [analysis, setAnalysis] = useState<PromptAnalysis | null>(() =>
    analyzePrompt(SAMPLE_PROMPT)
  );

  const analyze = () => setAnalysis(analyzePrompt(prompt));

  return (
    <ToolLayout
      toolId="prompt-optimizer"
      title="Prompt Optimizer"
      description="Heuristic analyzer that scores prompt clarity, missing context, output format specs, and constraints."
      category="ai"
      onReset={() => {
        setPrompt("");
        setAnalysis(null);
      }}
      onLoadExample={() => {
        setPrompt(SAMPLE_PROMPT);
        setAnalysis(analyzePrompt(SAMPLE_PROMPT));
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Pane title="Your Prompt">
            <TextArea
              rows={10}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Paste a prompt to analyze..."
            />
            <div className="pt-3 flex gap-2">
              <PrimaryButton onClick={analyze}>
                <Gauge className="w-3.5 h-3.5" />
                Analyze
              </PrimaryButton>
              <SecondaryButton onClick={() => setPrompt(SAMPLE_PROMPT)}>
                <RefreshCw className="w-3.5 h-3.5" />
                Sample
              </SecondaryButton>
            </div>
          </Pane>

          {analysis && (
            <Pane title="Quality Score">
              <ScoreRing score={analysis.score} />
              <div className="pt-3 grid grid-cols-3 gap-2">
                <StatCard label="Words" value={prompt.trim().split(/\s+/).filter(Boolean).length} />
                <StatCard label="Tokens (est)" value={estimateTokens(prompt)} accent="text-purple-600 dark:text-purple-400" />
                <StatCard label="Chars" value={prompt.length} accent="text-emerald-600 dark:text-emerald-400" />
              </div>
            </Pane>
          )}
        </div>

        {analysis && (
          <>
            <Pane title="Criteria Breakdown">
              <div className="space-y-3">
                {analysis.criteria.map((c) => (
                  <div key={c.key}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                        {c.label}
                      </span>
                      <span className="text-xs font-mono text-neutral-400 dark:text-neutral-500">
                        {c.score}/100
                      </span>
                    </div>
                    <div className="h-2 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${barColor(c.score)} transition-all`}
                        style={{ width: `${c.score}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-1">
                      {c.suggestion}
                    </p>
                  </div>
                ))}
              </div>
            </Pane>

            {analysis.suggestions.length > 0 && (
              <Pane title="Suggested Improvements">
                <ul className="space-y-1.5">
                  {analysis.suggestions.map((s, i) => (
                    <li key={i} className="text-sm text-neutral-700 dark:text-neutral-300 flex gap-2">
                      <span className="text-blue-500">•</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </Pane>
            )}

            <CodeOutput
              value={analysis.optimized}
              filename="optimized-prompt.txt"
              label="Optimized Rewrite"
            />
          </>
        )}
      </div>
    </ToolLayout>
  );
}