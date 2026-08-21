import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, Pane, Field } from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { COMMON_PATTERNS, testPattern } from "./logic";

const CATEGORIES = ["Contact", "Network", "Data & Format", "Security", "Markup"];

export default function CommonRegexPatternsTool() {
  const [testText, setTestText] = useState(
    "Email user@example.com, visit https://devtoolbox.app at 192.168.1.1 or call (555) 123-4567 today. #a1b2c3"
  );

  const results = useMemo(
    () =>
      Object.fromEntries(
        COMMON_PATTERNS.map((p) => [p.id, testPattern(p, testText)])
      ),
    [testText]
  );

  return (
    <ToolLayout
      toolId="common-regex-patterns"
      title="Common Regex Pattern Library"
      description="Curated collection of tested regexes for emails, URLs, IP addresses, dates, and passwords."
      category="regex"
      onReset={() => setTestText("")}
      onLoadExample={() =>
        setTestText(
          "Email user@example.com, visit https://devtoolbox.app at 192.168.1.1 or call (555) 123-4567 today. #a1b2c3"
        )
      }
    >
      <div className="space-y-6">
        <Pane title="Test Against All Patterns">
          <Field
            label="Shared Test Text"
            hint="Each card below shows which patterns match this text."
          >
            <TextArea
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              rows={4}
              placeholder="Paste text to test against every pattern in the library..."
            />
          </Field>
        </Pane>

        {CATEGORIES.map((category) => {
          const entries = COMMON_PATTERNS.filter((p) => p.category === category);
          if (entries.length === 0) return null;
          return (
            <div key={category} className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                {category}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {entries.map((entry) => {
                  const res = results[entry.id];
                  return (
                    <div
                      key={entry.id}
                      className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-bold text-neutral-900 dark:text-white">
                            {entry.name}
                          </h4>
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                            {entry.description}
                          </p>
                        </div>
                        <CopyButton value={entry.pattern} label="Copy" />
                      </div>

                      <div className="flex items-center gap-2">
                        <code className="px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-mono text-xs text-blue-600 dark:text-blue-400 break-all">
                          {entry.pattern}
                        </code>
                        {entry.flags && (
                          <span className="text-[11px] font-mono text-neutral-500">
                            /{entry.flags}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 text-[11px]">
                        <span className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono">
                          ✓ {entry.example}
                        </span>
                        <span className="px-2 py-1 rounded-md bg-red-500/10 text-red-500 font-mono">
                          ✗ {entry.badExample}
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-neutral-500 dark:text-neutral-400">
                            Matches in test text:
                          </span>
                          <span className="font-mono text-neutral-900 dark:text-neutral-100">
                            {res.matchCount}
                          </span>
                        </div>
                        {res.error ? (
                          <p className="text-[11px] font-mono text-red-500 mt-1">
                            {res.error}
                          </p>
                        ) : res.matchCount === 0 ? (
                          <p className="text-[11px] text-neutral-500 mt-1">
                            No matches. Try editing the test text above.
                          </p>
                        ) : (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {res.ranges.map((r, i) => (
                              <code
                                key={i}
                                className="px-1.5 py-0.5 rounded bg-amber-300/30 dark:bg-amber-400/20 text-neutral-900 dark:text-white font-mono text-[11px] break-all"
                              >
                                {r.text}
                              </code>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </ToolLayout>
  );
}