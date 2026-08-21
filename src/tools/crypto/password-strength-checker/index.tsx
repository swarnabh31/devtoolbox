import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextInput, StatCard, Pane } from "../../../components/shared/kit";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { analyzePassword } from "./logic";

export default function PasswordStrengthCheckerTool() {
  const [password, setPassword] = useState("");

  const analysis = useMemo(() => analyzePassword(password), [password]);

  return (
    <ToolLayout
      toolId="password-strength-checker"
      title="Password Strength & Entropy Analyzer"
      description="Analyze password complexity, estimated crack time, and entropy score."
      category="crypto"
      onReset={() => setPassword("")}
      onLoadExample={() => setPassword("Tr0ub4dor&3")}
    >
      <div className="space-y-4">
        <Pane title="Password">
          <TextInput
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Type a password to analyze..."
            className="!text-sm"
          />
          {analysis.commonPassword && password.length > 0 && (
            <p className="text-[11px] font-mono text-red-500 mt-2">
              This is a commonly used, easily guessed password.
            </p>
          )}
        </Pane>

        {password.length === 0 ? (
          <div className="p-6 bg-neutral-100 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-center text-xs text-neutral-500">
            Enter a password above to see live strength analysis.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Length" value={analysis.length} />
              <StatCard label="Char Classes" value={analysis.charClasses} />
              <StatCard label="Entropy" value={`${analysis.entropyBits} bits`} accent={analysis.gradeColor} />
              <StatCard label="Crack Time (MD5)" value={analysis.crackTimes.md5} accent={analysis.gradeColor} hint="Offline GPU attack" />
            </div>

            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  Strength Score
                </span>
                <span className={`text-sm font-bold ${analysis.gradeColor}`}>{analysis.grade}</span>
              </div>
              <div className="h-3 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${analysis.score}%`,
                    backgroundColor:
                      analysis.score >= 80
                        ? "#10b981"
                        : analysis.score >= 60
                          ? "#22c55e"
                          : analysis.score >= 40
                            ? "#3b82f6"
                            : analysis.score >= 20
                              ? "#f59e0b"
                              : "#ef4444",
                  }}
                />
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Score: {analysis.score}/100 based on entropy, length, and known-pattern penalties.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  Criteria Checklist
                </h3>
                {analysis.checks.map((c) => (
                  <div key={c.id} className="flex items-center gap-2.5">
                    {c.met ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                    )}
                    <span className="text-xs text-neutral-700 dark:text-neutral-300 flex-1">{c.label}</span>
                    <span className={`text-[11px] font-mono ${c.met ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
                      {c.detail}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                    Estimated Crack Time
                  </h3>
                  {(["md5", "sha1", "bcrypt"] as const).map((k) => (
                    <div key={k} className="flex items-center justify-between text-xs">
                      <span className="text-neutral-500 dark:text-neutral-400 font-mono uppercase">
                        {k}
                      </span>
                      <span className="font-mono text-neutral-900 dark:text-neutral-100">
                        {analysis.crackTimes[k]}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                    Improvement Tips
                  </h3>
                  {analysis.tips.length === 0 ? (
                    <p className="text-xs text-neutral-500">No improvements needed.</p>
                  ) : (
                    analysis.tips.map((t, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <span className="text-xs text-neutral-700 dark:text-neutral-300">{t}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}