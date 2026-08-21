import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextInput, TextArea, Pane, Field } from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { CHEAT_SECTIONS, findMatches } from "./logic";

export default function RegexCheatsheetTool() {
  const [tryPattern, setTryPattern] = useState("\\b\\d{3}-\\d{4}\\b");
  const [tryText, setTryText] = useState("Call 555-1234 or 555-9876 for help.");

  const result = useMemo(
    () => findMatches(tryPattern, "g", tryText),
    [tryPattern, tryText]
  );

  const highlighted = useMemo(() => {
    const segments: React.ReactNode[] = [];
    let last = 0;
    result.ranges.forEach((r, idx) => {
      if (r.start > last) segments.push(tryText.slice(last, r.start));
      segments.push(
        <mark key={idx} className="bg-amber-300/60 dark:bg-amber-400/30 text-neutral-900 dark:text-white rounded px-0.5">
          {r.text}
        </mark>
      );
      last = r.end;
    });
    if (last < tryText.length) segments.push(tryText.slice(last));
    return segments;
  }, [result, tryText]);

  return (
    <ToolLayout
      toolId="regex-cheatsheet"
      title="Regex Cheat Sheet & Quick Reference"
      description="Quick reference guide for character classes, anchors, quantifiers, and lookaheads."
      category="regex"
      onReset={() => {
        setTryPattern("");
        setTryText("");
      }}
      onLoadExample={() => {
        setTryPattern("\\b\\d{3}-\\d{4}\\b");
        setTryText("Call 555-1234 or 555-9876 for help.");
      }}
    >
      <div className="space-y-6">
        <Pane title="Try It — Live Test">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Field label="Test String">
                <TextArea
                  value={tryText}
                  onChange={(e) => setTryText(e.target.value)}
                  rows={3}
                  placeholder="Paste text to test any pattern from the tables below..."
                />
              </Field>
            </div>
            <Field label="Pattern (global flag)">
              <TextInput
                value={tryPattern}
                onChange={(e) => setTryPattern(e.target.value)}
                placeholder="e.g. \\b\\d{3}-\\d{4}\\b"
              />
            </Field>
          </div>
          {result.error && <p className="text-[11px] font-mono text-red-500">{result.error}</p>}
          {!result.error && (
            <div className="pt-3">
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mb-1.5">
                Matches: {result.matchCount}
              </p>
              <div className="p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-xs font-mono whitespace-pre-wrap leading-relaxed text-neutral-900 dark:text-neutral-100 min-h-[60px]">
                {highlighted.length > 0 ? highlighted : tryText}
              </div>
            </div>
          )}
        </Pane>

        {CHEAT_SECTIONS.map((section) => (
          <div
            key={section.id}
            className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-baseline justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                  {section.title}
                </h3>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                  {section.blurb}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 divide-neutral-200 dark:divide-neutral-800">
              {section.items.map((item) => (
                <div
                  key={item.pattern}
                  className="flex items-center gap-3 px-5 py-3 md:border-b md:border-neutral-200 md:dark:border-neutral-800"
                >
                  <code className="px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-mono text-xs text-blue-600 dark:text-blue-400 shrink-0">
                    {item.pattern}
                  </code>
                  <CopyButton value={item.pattern} label="" className="!px-2 !py-1" />
                  <span className="text-xs text-neutral-600 dark:text-neutral-300 flex-1">
                    {item.matches}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </ToolLayout>
  );
}