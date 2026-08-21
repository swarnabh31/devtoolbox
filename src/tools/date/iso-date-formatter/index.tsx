import React, { useMemo, useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CopyButton } from "../../../components/shared/CopyButton";
import { TextInput, SelectInput, Pane, CodeOutput } from "../../../components/shared/kit";
import {
  DATE_FORMATS,
  LOCALES,
  formatDateValue,
  dateToLocalInputValue,
} from "./logic";

export default function IsoDateFormatterTool() {
  const [input, setInput] = useState(() => dateToLocalInputValue(new Date()));
  const [format, setFormat] = useState("iso");
  const [locale, setLocale] = useState("en-US");

  const date = useMemo(() => new Date(input), [input]);
  const valid = !isNaN(date.getTime());

  const rows = DATE_FORMATS.map((f) => ({
    ...f,
    value: valid ? formatDateValue(date, f.id, locale) : "",
  }));

  const primary = rows.find((r) => r.id === format);

  return (
    <ToolLayout
      toolId="iso-date-formatter"
      title="ISO Date Formatter"
      description="Format timestamps into ISO 8601, RFC 2822, and custom localized strings."
      category="date"
      onReset={() => setInput(dateToLocalInputValue(new Date()))}
      onLoadExample={() =>
        setInput(dateToLocalInputValue(new Date(Date.UTC(2026, 0, 15, 9, 30, 45))))
      }
    >
      <div className="space-y-4">
        <Pane title="Input Instant">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TextInput
              type="datetime-local"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <SelectInput
              value={format}
              onChange={setFormat}
              options={DATE_FORMATS.map((f) => ({ value: f.id, label: f.label }))}
            />
            <SelectInput
              value={locale}
              onChange={setLocale}
              options={LOCALES.map((l) => ({ value: l.value, label: l.label }))}
            />
          </div>
          {!valid && (
            <p className="text-[11px] font-mono text-red-500">Enter a valid date and time.</p>
          )}
        </Pane>

        {valid && (
          <>
            <Pane title="Selected Format">
              <CodeOutput
                value={primary?.value ?? ""}
                filename="formatted-date.txt"
                label={`${primary?.label ?? ""} (${locale})`}
              />
            </Pane>

            <Pane title="All Formats for This Instant">
              <div className="space-y-2">
                {rows.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                        {row.label}
                      </p>
                      <p className="text-sm font-mono text-neutral-900 dark:text-white truncate">
                        {row.value}
                      </p>
                    </div>
                    <CopyButton value={row.value} label="Copy" />
                  </div>
                ))}
              </div>
            </Pane>
          </>
        )}
      </div>
    </ToolLayout>
  );
}