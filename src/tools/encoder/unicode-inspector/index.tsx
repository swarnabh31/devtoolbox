import React, { useMemo, useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, StatCard } from "../../../components/shared/kit";
import { inspectUnicode } from "./logic";
import type { UnicodeCategory } from "./logic";

const MAX_ROWS = 300;

const categoryBadge: Record<UnicodeCategory, string> = {
  letter: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  digit: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
  symbol: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
  emoji: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
  other: "bg-neutral-500/10 text-neutral-500 dark:text-neutral-400 border-neutral-500/30",
};

function displayChar(ch: string): string {
  if (ch === " ") return "␣";
  if (ch === "\n") return "⏎";
  if (ch === "\t") return "⭾";
  if (ch === "\r") return "↵";
  return ch;
}

export default function UnicodeInspectorTool() {
  const [input, setInput] = useState("Hello 👋 — Aéh 漢字 ✓ ½ 🚀");

  const { chars, counts } = useMemo(() => inspectUnicode(input), [input]);
  const visible = chars.slice(0, MAX_ROWS);

  return (
    <ToolLayout
      toolId="unicode-inspector"
      title="Unicode Inspector"
      description="Inspect character codes, UTF-8 and UTF-16 hex values, and emoji sequences — with surrogate-pair aware analysis."
      category="encoder"
      onReset={() => setInput("")}
      onLoadExample={() => setInput("Hello 👋 — Aéh 漢字 ✓ ½ 🚀")}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <StatCard label="Letters" value={counts.letter} accent="text-emerald-600 dark:text-emerald-400" />
          <StatCard label="Digits" value={counts.digit} accent="text-blue-600 dark:text-blue-400" />
          <StatCard label="Symbols" value={counts.symbol} accent="text-purple-600 dark:text-purple-400" />
          <StatCard label="Emoji" value={counts.emoji} accent="text-amber-600 dark:text-amber-400" />
          <StatCard label="Other" value={counts.other} accent="text-neutral-500" />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Text to Inspect
          </label>
          <TextArea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={6}
            placeholder="Type or paste any Unicode text..."
          />
        </div>

        <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
                  <th className="px-3 py-2">Char</th>
                  <th className="px-3 py-2">Codepoint</th>
                  <th className="px-3 py-2">Decimal</th>
                  <th className="px-3 py-2">UTF-8 Bytes</th>
                  <th className="px-3 py-2">UTF-16 Units</th>
                  <th className="px-3 py-2">Category</th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-neutral-400">
                      No characters to inspect yet.
                    </td>
                  </tr>
                )}
                {visible.map((info, i) => (
                  <tr
                    key={i}
                    className="border-b border-neutral-200/50 dark:border-neutral-800/50 last:border-0 text-neutral-700 dark:text-neutral-300"
                  >
                    <td className="px-3 py-1.5 text-base text-center">{displayChar(info.char)}</td>
                    <td className="px-3 py-1.5 text-blue-600 dark:text-blue-400">{info.codepoint}</td>
                    <td className="px-3 py-1.5">{info.decimal}</td>
                    <td className="px-3 py-1.5 text-emerald-600 dark:text-emerald-400">{info.utf8.join(" ")}</td>
                    <td className="px-3 py-1.5 text-purple-600 dark:text-purple-400">{info.utf16.join(" ")}</td>
                    <td className="px-3 py-1.5">
                      <span className={`px-1.5 py-0.5 rounded-md border text-[10px] uppercase ${categoryBadge[info.category]}`}>
                        {info.category}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {chars.length > MAX_ROWS && (
            <p className="p-3 text-[11px] text-neutral-400">
              Showing first {MAX_ROWS} of {chars.length} characters.
            </p>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}