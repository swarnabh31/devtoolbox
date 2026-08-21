import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { NumberInput, SelectInput, SliderInput, CodeOutput, Pane, Field } from "../../../components/shared/kit";
import type { GridParams, AutoFlow } from "./logic";
import { buildGridCss, DEFAULT_PARAMS, cellColor } from "./logic";

export default function GridPlaygroundTool() {
  const [params, setParams] = useState<GridParams>({ ...DEFAULT_PARAMS });
  const css = useMemo(() => buildGridCss(params), [params]);

  const cellCount = params.columns * params.rows;

  const update = (patch: Partial<GridParams>) => setParams((p) => ({ ...p, ...patch }));

  return (
    <ToolLayout
      toolId="grid-playground"
      title="CSS Grid Layout Generator"
      description="Visual grid builder for rows, columns, gaps, and areas."
      category="css"
      onReset={() => setParams({ ...DEFAULT_PARAMS })}
      onLoadExample={() => setParams({ columns: 6, rows: 4, gap: 12, autoFlow: "column dense" })}
    >
      <div className="space-y-4">
        <Pane title="Grid Controls">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Field label="Columns">
              <NumberInput min={1} max={12} value={params.columns} onChange={(e) => update({ columns: Math.max(1, Math.min(12, Number(e.target.value) || 1)) })} />
            </Field>
            <Field label="Rows">
              <NumberInput min={1} max={12} value={params.rows} onChange={(e) => update({ rows: Math.max(1, Math.min(12, Number(e.target.value) || 1)) })} />
            </Field>
            <Field label="Auto Flow">
              <SelectInput value={params.autoFlow} onChange={(v) => update({ autoFlow: v as AutoFlow })} options={[
                { value: "row", label: "row" },
                { value: "column", label: "column" },
                { value: "row dense", label: "row dense" },
                { value: "column dense", label: "column dense" },
              ]} />
            </Field>
            <div className="pt-1">
              <SliderInput label="Gap" value={params.gap} min={0} max={32} suffix="px" onChange={(v) => update({ gap: v })} />
            </div>
          </div>
        </Pane>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Live Preview ({cellCount} cells)
          </label>
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
            <div
              className="min-h-[300px] rounded-xl"
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${params.columns}, 1fr)`,
                gridTemplateRows: `repeat(${params.rows}, 1fr)`,
                gap: params.gap,
                gridAutoFlow: params.autoFlow,
              }}
            >
              {Array.from({ length: cellCount }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-lg flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: cellColor(i), minHeight: 40 }}
                >
                  {i + 1}
                </div>
              ))}
            </div>
          </div>
        </div>

        <CodeOutput value={css} filename="grid.css" label="Generated CSS" />
      </div>
    </ToolLayout>
  );
}