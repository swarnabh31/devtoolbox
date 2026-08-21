import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, PrimaryButton, StatCard, Pane } from "../../../components/shared/kit";
import { CheckCircle2, XCircle } from "lucide-react";
import { validateBulkGuids, validateGuid } from "./logic";

export default function GuidValidatorTool() {
  const [input, setInput] = useState(
    "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d\n123e4567-e89b-12d3-a456-426614174000\nnot-a-guid\n00000000-0000-0000-0000-000000000000"
  );
  const [result, setResult] = useState(() => validateBulkGuids(input));

  const handleValidate = () => setResult(validateBulkGuids(input));
  const single = result.items.length === 1 ? validateGuid(result.items[0].input) : null;

  return (
    <ToolLayout
      toolId="guid-validator"
      title="UUID / GUID Validator"
      description="Validate UUID formatting, variant, and version specs."
      category="uuid"
      onReset={() => {
        setInput("");
        setResult({ items: [], validCount: 0, invalidCount: 0 });
      }}
      onLoadExample={() => {
        const sample =
          "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d\n123e4567-e89b-12d3-a456-426614174000\nnot-a-guid\n00000000-0000-0000-0000-000000000000";
        setInput(sample);
        setResult(validateBulkGuids(sample));
      }}
    >
      <div className="space-y-4">
        <Pane title="UUIDs to Validate">
          <TextArea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={7}
            placeholder={"One UUID per line...\ne.g. 550e8400-e29b-41d4-a716-446655440000"}
            className="!text-[11px]"
          />
          <div className="pt-2">
            <PrimaryButton onClick={handleValidate} disabled={!input.trim()}>
              Validate
            </PrimaryButton>
          </div>
        </Pane>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Lines" value={result.items.length} />
          <StatCard label="Valid" value={result.validCount} accent="text-emerald-600 dark:text-emerald-400" />
          <StatCard label="Invalid" value={result.invalidCount} accent="text-red-500" />
          <StatCard
            label="Pass Rate"
            value={
              result.items.length === 0
                ? "—"
                : `${Math.round((result.validCount / result.items.length) * 100)}%`
            }
          />
        </div>

        {result.items.length > 0 && (
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Results ({result.items.length})
              </h3>
            </div>
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {result.items.map((item, idx) => (
                <div key={idx} className="px-5 py-3 flex items-start gap-3">
                  {item.valid ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-neutral-900 dark:text-neutral-100 break-all">
                      {item.input}
                    </p>
                    <p className={`text-[11px] mt-0.5 ${item.valid ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
                      {item.reason}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {single && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                UUID Properties
              </h3>
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-500 dark:text-neutral-400">Version</span>
                <span className="font-mono text-neutral-900 dark:text-neutral-100">{single.version}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-500 dark:text-neutral-400">Variant</span>
                <span className="font-mono text-neutral-900 dark:text-neutral-100">{single.variant}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-500 dark:text-neutral-400">Verdict</span>
                <span className={`font-bold ${single.valid ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
                  {single.valid ? "Valid RFC 4122 UUID" : "Invalid"}
                </span>
              </div>
            </div>

            {single.breakdown && (
              <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
                <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                    Bit Breakdown
                  </h3>
                </div>
                <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {single.breakdown.segments.map((seg) => (
                    <div key={seg.label} className="px-5 py-2.5 flex items-center justify-between gap-3">
                      <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        {seg.label} · {seg.bytes} bytes
                      </span>
                      <span className="font-mono text-xs text-neutral-900 dark:text-neutral-100 break-all">
                        {seg.hex}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}