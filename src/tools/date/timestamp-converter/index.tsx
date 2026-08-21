import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextInput, Pane, StatCard, CodeOutput, SecondaryButton } from "../../../components/shared/kit";
import { convertTimestamp, NOW_TIMESTAMP } from "./logic";

export default function TimestampConverterTool() {
  const [input, setInput] = useState(NOW_TIMESTAMP);
  const result = convertTimestamp(input);

  return (
    <ToolLayout
      toolId="timestamp-converter"
      title="Unix Timestamp Converter"
      description="Convert Unix epoch timestamps (seconds or milliseconds) to ISO, UTC, and local date strings — or parse a date back into epoch values."
      category="date"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(NOW_TIMESTAMP)}
    >
      <div className="space-y-4">
        <Pane title="Epoch Input" actions={
          <SecondaryButton onClick={() => setInput(NOW_TIMESTAMP)}>Use Current Time</SecondaryButton>
        }>
          <TextInput
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="1712505600 or 1712505600000 or an ISO date"
          />
          {!result.valid && result.error && (
            <p className="text-[11px] font-mono text-red-500">{result.error}</p>
          )}
        </Pane>

        {result.valid && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Seconds" value={result.seconds?.toLocaleString()} />
              <StatCard label="Milliseconds" value={result.milliseconds?.toLocaleString()} accent="text-purple-600 dark:text-purple-400" />
              <StatCard label="Year" value={new Date(result.iso!).getUTCFullYear()} accent="text-emerald-600 dark:text-emerald-400" />
              <StatCard label="Relative" value={result.relative} accent="text-amber-600 dark:text-amber-400" />
            </div>

            <div className="grid grid-cols-1 gap-3">
              {[
                { label: "ISO 8601", value: result.iso! },
                { label: "UTC String", value: result.utc! },
                { label: "Local Time", value: result.local! },
              ].map((row) => (
                <Pane key={row.label} title={row.label}>
                  <CodeOutput value={row.value} filename={`${row.label.toLowerCase().replace(/\s/g, "-")}.txt`} />
                </Pane>
              ))}
            </div>
          </>
        )}
      </div>
    </ToolLayout>
  );
}