import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { Pane, Field } from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { findNearestTailwind, parseHex } from "./logic";

const DEFAULT_HEX = "#3B82F6";

export default function TailwindColorMatcherTool() {
  const [hex, setHex] = useState(DEFAULT_HEX);
  const valid = parseHex(hex) !== null;
  const result = valid ? findNearestTailwind(hex) : null;

  return (
    <ToolLayout
      toolId="tailwind-color-matcher"
      title="Tailwind Color Matcher"
      description="Find the nearest official Tailwind CSS color class for any HEX color, with the top 5 closest alternatives."
      category="color"
      onReset={() => setHex(DEFAULT_HEX)}
      onLoadExample={() => setHex("#F43F5E")}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Pane title="HEX Input" className="lg:col-span-1">
          <div className="space-y-4">
            <Field label="HEX Color">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={valid ? hex : DEFAULT_HEX}
                  onChange={(e) => setHex(e.target.value)}
                  className="w-12 h-10 shrink-0 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={hex}
                  onChange={(e) => setHex(e.target.value)}
                  spellCheck={false}
                  placeholder="#RRGGBB"
                  className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
                />
              </div>
            </Field>
            {!valid && (
              <p className="text-[11px] font-mono text-red-500">
                Enter a valid 3 or 6 digit HEX color.
              </p>
            )}
            <div className="p-4 bg-neutral-100 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Matching method
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-2 leading-relaxed">
                Weighted Euclidean distance in HSL space against the full Tailwind
                v3/v4 palette (22 hues × 11 shades, 242 colors).
              </p>
            </div>
          </div>
        </Pane>

        <Pane title="Matched Class" className="lg:col-span-2">
          {result ? (
            <div className="space-y-5">
              <div className="flex items-center gap-4 p-4 bg-neutral-100 dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                <div
                  className="h-16 w-16 shrink-0 rounded-xl border border-neutral-200 dark:border-neutral-700"
                  style={{ backgroundColor: result.match.hex }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xl font-bold text-neutral-900 dark:text-white font-mono">
                      bg-{result.match.name}
                    </p>
                    <CopyButton value={`bg-${result.match.name}`} label="" className="!px-2 shrink-0" />
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 font-mono">
                    {result.match.hex} · distance {result.match.delta.toFixed(1)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-2">
                  Top 5 Alternatives
                </p>
                <div className="space-y-2">
                  {result.alternatives.map((alt) => (
                    <div
                      key={alt.name}
                      className="flex items-center gap-3 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900"
                    >
                      <div
                        className="h-8 w-8 shrink-0 rounded-lg border border-neutral-200 dark:border-neutral-700"
                        style={{ backgroundColor: alt.hex }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-mono font-semibold text-neutral-800 dark:text-neutral-200">
                          bg-{alt.name}
                        </p>
                        <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                          {alt.hex} · Δ {alt.delta.toFixed(1)}
                        </p>
                      </div>
                      <CopyButton value={`bg-${alt.name}`} label="" className="!px-2 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              Enter a valid HEX color to find its nearest Tailwind class.
            </p>
          )}
        </Pane>
      </div>
    </ToolLayout>
  );
}