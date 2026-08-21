import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { testRegex } from "./logic";

export default function RegexTesterTool() {
  const [pattern, setPattern] = useState("([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})");
  const [flags, setFlags] = useState("gi");
  const [text, setText] = useState(
    "Contact support@devtoolbox.app or sales@company.org for offline tools support."
  );

  const result = testRegex(pattern, flags, text);

  return (
    <ToolLayout
      toolId="regex-tester"
      title="Interactive Regex Tester"
      description="Test JavaScript regular expressions live with capture groups and match highlighting."
      category="regex"
      onReset={() => {
        setPattern("");
        setText("");
      }}
      onLoadExample={() => {
        setPattern("\\b\\d{3}-\\d{3}-\\d{4}\\b");
        setText("Call us at 555-123-4567 or emergency 555-987-6543 today.");
      }}
    >
      <div className="space-y-6">
        {/* Expression + Flags Input */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-3 space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Regular Expression Pattern
            </label>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="e.g. ([a-z]+)"
              className="w-full p-3 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Flags (g, i, m, s)
            </label>
            <input
              type="text"
              value={flags}
              onChange={(e) => setFlags(e.target.value)}
              placeholder="gi"
              className="w-full p-3 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
            />
          </div>
        </div>

        {/* Test Text */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Test String
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            placeholder="Type or paste test string..."
            className="w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
          />
        </div>

        {/* Matches Overview */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
              Matches ({result.matchCount})
            </h3>
            {!result.isValid && (
              <span className="text-xs font-semibold text-red-500">
                {result.error}
              </span>
            )}
          </div>

          {result.matches.length > 0 ? (
            <div className="space-y-2">
              {result.matches.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl text-xs font-mono space-y-1"
                >
                  <div className="flex items-center justify-between text-blue-600 dark:text-blue-400 font-bold">
                    <span>Match #{idx + 1}</span>
                    <span className="text-neutral-500 font-normal">
                      Index: {m.index}
                    </span>
                  </div>
                  <p className="bg-white dark:bg-neutral-950 p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-emerald-400 font-bold">
                    {m.match}
                  </p>
                  {m.groups.length > 0 && (
                    <div className="pt-1 text-neutral-500 text-[11px]">
                      Capture Groups: {m.groups.map((g, i) => `$${i + 1} = "${g}"`).join(", ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 bg-neutral-100 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-center text-xs text-neutral-500">
              No matches found for current regex pattern.
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
