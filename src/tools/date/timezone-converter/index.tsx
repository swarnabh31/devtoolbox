import React, { useMemo, useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CopyButton } from "../../../components/shared/CopyButton";
import { TextInput, SelectInput, Pane, StatCard } from "../../../components/shared/kit";
import {
  TIMEZONES,
  getZoneTime,
  dateToLocalInputValue,
  type ZoneTime,
} from "./logic";

function ZoneTimeCard({
  zoneLabel,
  zoneId,
  time,
  accent,
}: {
  zoneLabel: string;
  zoneId: string;
  time: ZoneTime;
  accent?: string;
}) {
  return (
    <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className={`text-sm font-bold ${accent ?? "text-blue-600 dark:text-blue-400"}`}>
            {zoneLabel}
          </p>
          <p className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500">
            {zoneId} · {time.offset} · {time.abbr}
          </p>
        </div>
        <CopyButton value={time.time} label="Copy" />
      </div>
      <p className="text-xl font-mono text-neutral-900 dark:text-white">{time.time}</p>
    </div>
  );
}

export default function TimezoneConverterTool() {
  const [input, setInput] = useState(() => dateToLocalInputValue(new Date()));
  const [zoneA, setZoneA] = useState("America/New_York");
  const [zoneB, setZoneB] = useState("Asia/Kolkata");

  const date = useMemo(() => new Date(input), [input]);
  const valid = !isNaN(date.getTime());

  const zoneOptions = TIMEZONES.map((z) => ({ value: z.id, label: `${z.label} — ${z.id}` }));

  return (
    <ToolLayout
      toolId="timezone-converter"
      title="Timezone Converter"
      description="Compare time across major world cities and timezones simultaneously."
      category="date"
      onReset={() => setInput(dateToLocalInputValue(new Date()))}
      onLoadExample={() =>
        setInput(dateToLocalInputValue(new Date(Date.now() + 24 * 3600 * 1000)))
      }
    >
      <div className="space-y-4">
        <Pane title="Reference Time">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TextInput
              type="datetime-local"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <SelectInput value={zoneA} onChange={setZoneA} options={zoneOptions} />
            <SelectInput value={zoneB} onChange={setZoneB} options={zoneOptions} />
          </div>
          {!valid && (
            <p className="text-[11px] font-mono text-red-500">Enter a valid date and time.</p>
          )}
        </Pane>

        {valid && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ZoneTimeCard
                zoneLabel={zoneA}
                zoneId={zoneA}
                time={getZoneTime(date, zoneA)}
                accent="text-blue-600 dark:text-blue-400"
              />
              <ZoneTimeCard
                zoneLabel={zoneB}
                zoneId={zoneB}
                time={getZoneTime(date, zoneB)}
                accent="text-purple-600 dark:text-purple-400"
              />
            </div>

            <Pane title={`All Zones — ${date.toLocaleString()}`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {TIMEZONES.map((z) => {
                  const t = getZoneTime(date, z.id);
                  return (
                    <div
                      key={z.id}
                      className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                          {z.label}
                        </p>
                        <CopyButton value={t.time} label="Copy" />
                      </div>
                      <p className="text-sm font-mono text-neutral-900 dark:text-white truncate">
                        {t.time}
                      </p>
                      <p className="text-[10px] font-mono text-neutral-400 dark:text-neutral-500">
                        {t.offset} · {t.abbr}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Pane>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatCard label="Zones Listed" value={TIMEZONES.length} />
              <StatCard
                label="Zone A Offset"
                value={getZoneTime(date, zoneA).offset}
                accent="text-blue-600 dark:text-blue-400"
              />
              <StatCard
                label="Zone B Offset"
                value={getZoneTime(date, zoneB).offset}
                accent="text-purple-600 dark:text-purple-400"
              />
            </div>
          </>
        )}
      </div>
    </ToolLayout>
  );
}