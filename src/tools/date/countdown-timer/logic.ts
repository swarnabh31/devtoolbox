export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export interface CountdownState {
  done: boolean;
  totalMs: number;
  remainingMs: number;
  elapsedMs: number;
  progress: number;
  parts: CountdownParts;
}

export function computeCountdown(
  target: Date,
  now: Date,
  startedAt: Date | null
): CountdownState {
  const targetMs = target.getTime();
  const startMs = startedAt ? startedAt.getTime() : targetMs;
  const nowMs = now.getTime();

  const totalMs = Math.max(0, targetMs - startMs);
  const remainingMs = targetMs - nowMs;
  const done = remainingMs <= 0;

  const clamped = Math.max(0, remainingMs);
  const totalSec = Math.floor(clamped / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const elapsedMs = Math.max(0, Math.min(totalMs, nowMs - startMs));
  const progress = totalMs > 0 ? Math.min(1, Math.max(0, elapsedMs / totalMs)) : done ? 1 : 0;

  return {
    done,
    totalMs,
    remainingMs,
    elapsedMs,
    progress,
    parts: { days, hours, minutes, seconds },
  };
}

export function pad2(n: number): string {
  return n.toString().padStart(2, "0");
}

export function formatClock(p: CountdownParts): string {
  return `${p.days} : ${pad2(p.hours)} : ${pad2(p.minutes)} : ${pad2(p.seconds)}`;
}

export function dateToLocalInputValue(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}