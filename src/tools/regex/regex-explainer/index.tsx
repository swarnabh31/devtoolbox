import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextInput, Pane, Field } from "../../../components/shared/kit";
import { explainRegex } from "./logic";

const FLAGS: { flag: string; label: string }[] = [
  { flag: "g", label: "global" },
  { flag: "i", label: "insensitive" },
  { flag: "m", label: "multiline" },
  { flag: "s", label: "dotall" },
  { flag: "u", label: "unicode" },
];

export default function RegexExplainerTool() {
  const [pattern, setPattern] = useState("^(?=.*[A-Z])(?=.*\\d)[\\w!@#$%^&*]{8,}$");
  const [flags, setFlags] = useState<string[]>([]);

  const result = useMemo(() => explainRegex(pattern), [pattern]);

  const toggleFlag = (flag: string) => {
    setFlags((prev) =>
      prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]
    );
  };

  return (
    <ToolLayout
      toolId="regex-explainer"
      title="Regex Pattern Explainer"
      description="Break down complex regular expression syntax into plain English explanations."
      category="regex"
      onReset={() => {
        setPattern("");
        setFlags([]);
      }}
      onLoadExample={() => {
        setPattern("^\\d{3}-\\d{2}-\\d{4}$");
        setFlags([]);
      }}
    >
      <div className="space-y-4">
        <Pane title="Pattern & Flags">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Field label="Regular Expression" hint="Enter without surrounding slashes">
                <TextInput
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  placeholder="e.g. ^\\d{3}-\\d{2}-\\d{4}$"
                />
              </Field>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5">
                Flags (informational)
              </label>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {FLAGS.map(({ flag, label }) => {
                  const active = flags.includes(flag);
                  return (
                    <button
                      key={flag}
                      type="button"
                      onClick={() => toggleFlag(flag)}
                      title={label}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition-colors ${
                        active
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                      }`}
                    >
                      {flag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Pane>

        {result.error && (
          <p className="text-[11px] font-mono text-red-500">{result.error}</p>
        )}

        {result.ok && result.tokens.length > 0 && (
          <>
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-3">
                Plain English Summary
              </h3>
              <p className="text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed">
                {result.summary}
              </p>
            </div>

            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  Token Breakdown ({result.tokens.length})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
                      <th className="px-5 py-2.5 font-bold">Token</th>
                      <th className="px-5 py-2.5 font-bold">Meaning</th>
                      <th className="px-5 py-2.5 font-bold">Example</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                    {result.tokens.map((t, idx) => (
                      <tr key={idx}>
                        <td className="px-5 py-2.5 align-top">
                          <code className="px-2 py-0.5 rounded bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-blue-600 dark:text-blue-400 font-mono">
                            {t.token}
                          </code>
                        </td>
                        <td className="px-5 py-2.5 align-top text-neutral-700 dark:text-neutral-300">
                          {t.meaning}
                        </td>
                        <td className="px-5 py-2.5 align-top font-mono text-neutral-500 dark:text-neutral-400">
                          {t.example}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {result.ok && result.tokens.length === 0 && !result.error && (
          <div className="p-6 bg-neutral-100 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-center text-xs text-neutral-500">
            Enter a pattern above to see its explanation.
          </div>
        )}
      </div>
    </ToolLayout>
  );
}