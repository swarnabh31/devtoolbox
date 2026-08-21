import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextInput, Pane, StatCard, PrimaryButton } from "../../../components/shared/kit";
import { Calculator } from "lucide-react";
import { computeDateDifference, dateToLocalInputValue, type DateDifferenceResult } from "./logic";

const NOW = new Date();
const DEFAULT_START = dateToLocalInputValue(new Date(NOW.getTime() - 5 * 86400000));
const DEFAULT_END = dateToLocalInputValue(new Date(NOW.getTime() + 25 * 86400000));

export default function DateDifferenceTool() {
  const [start, setStart] = useState(DEFAULT_START);
  const [end, setEnd] = useState(DEFAULT_END);
  const [result, setResult] = useState<DateDifferenceResult | null>(null);

  const calculate = () => setResult(computeDateDifference(start, end));

  return (
    <ToolLayout
      toolId="date-difference"
      title="Date Difference Calculator"
      description="Calculate exact days, hours, minutes, and workdays between two dates."
      category="date"
      onReset={() => {
        setStart(DEFAULT_START);
        setEnd(DEFAULT_END);
        setResult(null);
      }}
      onLoadExample={() => {
        setStart(dateToLocalInputValue(new Date(NOW.getTime() - 90 * 86400000)));
        setEnd(dateToLocalInputValue(new Date(NOW.getTime() + 2 * 86400000)));
        setResult(null);
      }}
    >
      <div className="space-y-4">
        <Pane title="Date Range">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5">
                Start Date & Time
              </label>
              <TextInput type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5">
                End Date & Time
              </label>
              <TextInput type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>
          <div className="pt-1">
            <PrimaryButton onClick={calculate}>
              <Calculator className="w-3.5 h-3.5" />
              Calculate
            </PrimaryButton>
          </div>
          {result && !result.valid && (
            <p className="text-[11px] font-mono text-red-500">{result.error}</p>
          )}
        </Pane>

        {result?.valid && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Total Days" value={result.totalDays.toLocaleString()} />
              <StatCard label="Total Hours" value={result.totalHours.toLocaleString()} accent="text-purple-600 dark:text-purple-400" />
              <StatCard label="Total Minutes" value={result.totalMinutes.toLocaleString()} accent="text-emerald-600 dark:text-emerald-400" />
              <StatCard label="Total Seconds" value={result.totalSeconds.toLocaleString()} accent="text-amber-600 dark:text-amber-400" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Years" value={result.years} />
              <StatCard label="Months" value={result.months} accent="text-purple-600 dark:text-purple-400" />
              <StatCard label="Days" value={result.days} accent="text-emerald-600 dark:text-emerald-400" />
              <StatCard
                label="Workdays (Mon–Fri)"
                value={result.workdays.toLocaleString()}
                accent="text-amber-600 dark:text-amber-400"
              />
            </div>

            <Pane title="Human-Readable Breakdown">
              <p className="text-lg font-mono text-neutral-900 dark:text-white">
                {result.humanBreakdown}
              </p>
              <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-1">
                Calendar-based years, months, and days are computed with real month lengths and
                ignore time-of-day. Workdays exclude Saturdays and Sundays.
              </p>
            </Pane>
          </>
        )}
      </div>
    </ToolLayout>
  );
}