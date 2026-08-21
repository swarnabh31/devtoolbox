import React, { useEffect, useMemo, useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextInput, Pane, StatCard, PrimaryButton, SecondaryButton } from "../../../components/shared/kit";
import { Play, Pause, RotateCcw } from "lucide-react";
import {
  computeCountdown,
  formatClock,
  dateToLocalInputValue,
  type CountdownState,
} from "./logic";

const DEFAULT_TARGET = dateToLocalInputValue(new Date(Date.now() + 7 * 86400000));

export default function CountdownTimerTool() {
  const [targetStr, setTargetStr] = useState(DEFAULT_TARGET);
  const [running, setRunning] = useState(false);
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [now, setNow] = useState(() => new Date());

  const target = useMemo(() => new Date(targetStr), [targetStr]);
  const targetValid = !isNaN(target.getTime());

  const state: CountdownState | null = useMemo(() => {
    if (!targetValid) return null;
    return computeCountdown(target, now, startedAt);
  }, [target, targetValid, now, startedAt]);

  useEffect(() => {
    if (!running || !state || state.done) return;
    const id = window.setInterval(() => setNow(new Date()), 250);
    return () => window.clearInterval(id);
  }, [running, state, state?.done]);

  const start = () => {
    if (!targetValid || target.getTime() <= Date.now()) return;
    setStartedAt(new Date());
    setNow(new Date());
    setRunning(true);
  };

  const reset = () => {
    setRunning(false);
    setStartedAt(null);
    setTargetStr(DEFAULT_TARGET);
    setNow(new Date());
  };

  const isPastTarget = targetValid && target.getTime() <= Date.now();

  return (
    <ToolLayout
      toolId="countdown-timer"
      title="Countdown Timer"
      description="Create a live updating countdown clock for product launches and deadlines."
      category="date"
      onReset={reset}
      onLoadExample={() => {
        setTargetStr(dateToLocalInputValue(new Date(Date.now() + 15 * 60000)));
        setStartedAt(null);
        setRunning(false);
        setNow(new Date());
      }}
    >
      <div className="space-y-4">
        <Pane title="Target Time">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <TextInput
              type="datetime-local"
              value={targetStr}
              onChange={(e) => {
                setTargetStr(e.target.value);
                setRunning(false);
              }}
            />
            <PrimaryButton onClick={start} disabled={!targetValid || running || isPastTarget}>
              <Play className="w-3.5 h-3.5" />
              Start
            </PrimaryButton>
            <div className="flex gap-2">
              <SecondaryButton onClick={() => setRunning(false)} disabled={!running}>
                <Pause className="w-3.5 h-3.5" />
                Pause
              </SecondaryButton>
              <SecondaryButton onClick={reset}>
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </SecondaryButton>
            </div>
          </div>
          {!targetValid && (
            <p className="text-[11px] font-mono text-red-500">Enter a valid target date.</p>
          )}
          {targetValid && isPastTarget && (
            <p className="text-[11px] font-mono text-amber-500">
              Target is in the past — the countdown ends immediately.
            </p>
          )}
        </Pane>

        {state && targetValid && (
          <Pane title={state.done ? "Finished" : "Live Countdown"}>
            {state.done ? (
              <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                Time&apos;s up!
              </p>
            ) : (
              <>
                <p className="text-4xl sm:text-5xl font-mono font-bold text-neutral-900 dark:text-white tracking-tight tabular-nums">
                  {formatClock(state.parts)}
                </p>
                <div className="h-2.5 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-[width] duration-300"
                    style={{ width: `${Math.round(state.progress * 100)}%` }}
                  />
                </div>
                <p className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500">
                  {Math.round(state.progress * 100)}% elapsed toward target
                </p>
              </>
            )}
          </Pane>
        )}

        {state && !state.done && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Days" value={state.parts.days} />
            <StatCard label="Hours" value={state.parts.hours} accent="text-purple-600 dark:text-purple-400" />
            <StatCard label="Minutes" value={state.parts.minutes} accent="text-emerald-600 dark:text-emerald-400" />
            <StatCard label="Seconds" value={state.parts.seconds} accent="text-amber-600 dark:text-amber-400" />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}