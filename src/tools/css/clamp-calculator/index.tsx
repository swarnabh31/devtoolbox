import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { NumberInput, SliderInput, CodeOutput, Pane, Field, StatCard } from "../../../components/shared/kit";
import type { ClampParams } from "./logic";
import { computeClamp, DEFAULT_PARAMS } from "./logic";
import { Calculator } from "lucide-react";

export default function ClampCalculatorTool() {
  const [params, setParams] = useState<ClampParams>({ ...DEFAULT_PARAMS });
  const [previewVw, setPreviewVw] = useState(768);

  const result = useMemo(() => computeClamp(params), [params]);

  const update = (patch: Partial<ClampParams>) => setParams((p) => ({ ...p, ...patch }));

  return (
    <ToolLayout
      toolId="clamp-calculator"
      title="CSS Clamp() Calculator"
      description="Calculate fluid typography clamp(min, preferred, max) for responsive design."
      category="css"
      onReset={() => setParams({ ...DEFAULT_PARAMS })}
      onLoadExample={() => setParams({ minPx: 20, prefPx: 32, maxPx: 48, minVw: 375, maxVw: 1440, decimals: 3 })}
    >
      <div className="space-y-4">
        <Pane title="Typography Parameters">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <Field label="Min Size (px)">
              <NumberInput min={1} max={200} value={params.minPx} onChange={(e) => update({ minPx: Number(e.target.value) || 1 })} />
            </Field>
            <Field label="Preferred Size (px)">
              <NumberInput min={1} max={200} value={params.prefPx} onChange={(e) => update({ prefPx: Number(e.target.value) || 1 })} />
            </Field>
            <Field label="Max Size (px)">
              <NumberInput min={1} max={200} value={params.maxPx} onChange={(e) => update({ maxPx: Number(e.target.value) || 1 })} />
            </Field>
            <Field label="Min Viewport (px)">
              <NumberInput min={1} max={5000} value={params.minVw} onChange={(e) => update({ minVw: Number(e.target.value) || 1 })} />
            </Field>
            <Field label="Max Viewport (px)">
              <NumberInput min={1} max={5000} value={params.maxVw} onChange={(e) => update({ maxVw: Number(e.target.value) || 1 })} />
            </Field>
            <Field label="Decimal Places">
              <NumberInput min={0} max={4} value={params.decimals} onChange={(e) => update({ decimals: Math.max(0, Math.min(4, Number(e.target.value) || 0)) })} />
            </Field>
          </div>
          {result.error && <p className="text-[11px] font-mono text-red-500">{result.error}</p>}
        </Pane>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Viewport Slope" value={`${result.vwPercent} vw`} accent="text-blue-600 dark:text-blue-400" hint="per 100vw" />
          <StatCard label="Intercept" value={`${result.interceptPx} px`} accent="text-amber-600 dark:text-amber-400" hint="offset constant" />
          <StatCard label="Range" value={`${params.maxVw - params.minVw} px`} accent="text-neutral-700 dark:text-neutral-300" hint="viewport range" />
          <StatCard label="Size Delta" value={`${params.maxPx - params.minPx} px`} accent="text-emerald-600 dark:text-emerald-400" hint="min → max" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CodeOutput value={result.px} filename="clamp-px.css" label="clamp() in px" emptyPlaceholder="Fix the values above to see the clamp." />
          <CodeOutput value={result.rem} filename="clamp-rem.css" label="clamp() in rem (16px base)" emptyPlaceholder="Fix the values above to see the rem variant." />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Fluid Preview — simulate viewport width
          </label>
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-neutral-500">
              <span>{params.minVw}px</span>
              <span className="font-mono text-blue-600 dark:text-blue-400">{previewVw}px viewport</span>
              <span>{params.maxVw}px</span>
            </div>
            <SliderInput label="Simulated Viewport" value={previewVw} min={Math.min(params.minVw, params.maxVw)} max={Math.max(params.minVw, params.maxVw)} suffix="px" onChange={setPreviewVw} />
            <div className="rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 p-6 overflow-hidden">
              <p
                className="font-bold text-white leading-tight break-words"
                style={{ fontSize: result.px || "16px" }}
              >
                Fluid typography scales with the viewport.
              </p>
            </div>
          </div>
        </div>

        <Pane title="Breakdown">
          <ul className="space-y-1.5">
            {result.explanation.map((line, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                <Calculator className="w-4 h-4 mt-0.5 shrink-0 text-blue-500" />
                <span>{line}</span>
              </li>
            ))}
            {result.explanation.length === 0 && <li className="text-xs text-neutral-400">Fix the inputs to see the math.</li>}
          </ul>
        </Pane>
      </div>
    </ToolLayout>
  );
}