import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { Pane, Field } from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { Check, X } from "lucide-react";
import { evaluateWcag, parseHex, WCAG_BADGES } from "./logic";
import type { WcagEvaluation } from "./logic";

const DEFAULT_FG = "#1F2937";
const DEFAULT_BG = "#F9FAFB";

export default function ContrastCheckerTool() {
  const [fg, setFg] = useState(DEFAULT_FG);
  const [bg, setBg] = useState(DEFAULT_BG);

  const result: WcagEvaluation | null = evaluateWcag(fg, bg);
  const fgValid = parseHex(fg) !== null;
  const bgValid = parseHex(bg) !== null;

  return (
    <ToolLayout
      toolId="contrast-checker"
      title="WCAG Contrast Checker"
      description="Test foreground/background color pairs against the WCAG 2.1 AA and AAA contrast standards."
      category="color"
      onReset={() => {
        setFg(DEFAULT_FG);
        setBg(DEFAULT_BG);
      }}
      onLoadExample={() => {
        setFg("#FFFFFF");
        setBg("#2563EB");
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Pane title="Colors" className="lg:col-span-1">
          <div className="space-y-4">
            <Field label="Foreground (text)">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={fgValid ? fg : DEFAULT_FG}
                  onChange={(e) => setFg(e.target.value)}
                  className="w-12 h-10 shrink-0 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={fg}
                  onChange={(e) => setFg(e.target.value)}
                  spellCheck={false}
                  placeholder="#RRGGBB"
                  className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
                />
              </div>
            </Field>

            <Field label="Background">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={bgValid ? bg : DEFAULT_BG}
                  onChange={(e) => setBg(e.target.value)}
                  className="w-12 h-10 shrink-0 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={bg}
                  onChange={(e) => setBg(e.target.value)}
                  spellCheck={false}
                  placeholder="#RRGGBB"
                  className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
                />
              </div>
            </Field>

            {(!fgValid || !bgValid) && (
              <p className="text-[11px] font-mono text-red-500">
                Both colors must be valid 3 or 6 digit HEX values.
              </p>
            )}

            <div className="flex items-center justify-between gap-3 p-3 bg-neutral-100 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800">
              <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                Ratio
              </span>
              <CopyButton
                value={result ? result.ratio.toFixed(2) : ""}
                label=""
                className="!px-2"
              />
            </div>
          </div>
        </Pane>

        <Pane title="Result" className="lg:col-span-2">
          {result ? (
            <div className="space-y-5">
              <div className="text-center p-6 bg-neutral-100 dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Contrast Ratio
                </p>
                <p className="text-6xl font-black tabular-nums text-neutral-900 dark:text-white mt-1">
                  {result.ratio.toFixed(2)}
                </p>
                <p
                  className={`text-sm font-semibold mt-2 ${
                    result.aaNormal
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-red-500"
                  }`}
                >
                  {result.rating}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {WCAG_BADGES.map((badge) => {
                  const pass =
                    result[badge.key as keyof Pick<WcagEvaluation, "aaNormal" | "aaLarge" | "aaaNormal" | "aaaLarge">];
                  return (
                    <div
                      key={badge.key}
                      className={`flex items-center gap-3 p-3 rounded-xl border ${
                        pass
                          ? "bg-emerald-500/10 border-emerald-500/30"
                          : "bg-red-500/5 border-red-500/20"
                      }`}
                    >
                      {pass ? (
                        <Check className="w-5 h-5 text-emerald-500 shrink-0" />
                      ) : (
                        <X className="w-5 h-5 text-red-500 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                          {badge.label}
                        </p>
                        <p
                          className={`text-[11px] font-mono ${
                            pass
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-red-500"
                          }`}
                        >
                          {pass ? "Pass" : "Fail"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-700"
                style={{ backgroundColor: bg, color: fg }}
              >
                <p className="text-lg font-semibold">
                  The quick brown fox jumps over the lazy dog.
                </p>
                <p className="text-xs mt-2 opacity-90">
                  Large text example — used for the AA/AAA large-text thresholds.
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              Enter two valid HEX colors to compute their contrast ratio.
            </p>
          )}
        </Pane>
      </div>
    </ToolLayout>
  );
}