import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { SelectInput, SliderInput, CodeOutput, Pane, Field } from "../../../components/shared/kit";
import type { FlexParams, FlexDirection, JustifyContent, AlignItems, FlexWrap } from "./logic";
import { buildFlexCss, DEFAULT_PARAMS } from "./logic";

const BOXES = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981"];

export default function FlexboxPlaygroundTool() {
  const [params, setParams] = useState<FlexParams>({ ...DEFAULT_PARAMS });
  const css = useMemo(() => buildFlexCss(params), [params]);

  const update = (patch: Partial<FlexParams>) => setParams((p) => ({ ...p, ...patch }));

  return (
    <ToolLayout
      toolId="flexbox-playground"
      title="CSS Flexbox Interactive Playground"
      description="Visual controls for align-items, justify-content, flex-direction, and gap."
      category="css"
      onReset={() => setParams({ ...DEFAULT_PARAMS })}
      onLoadExample={() =>
        setParams({ direction: "row", justify: "space-between", align: "stretch", wrap: "wrap", gap: 20 })
      }
    >
      <div className="space-y-4">
        <Pane title="Flexbox Controls">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Field label="Flex Direction">
              <SelectInput value={params.direction} onChange={(v) => update({ direction: v as FlexDirection })} options={[
                { value: "row", label: "row" },
                { value: "row-reverse", label: "row-reverse" },
                { value: "column", label: "column" },
                { value: "column-reverse", label: "column-reverse" },
              ]} />
            </Field>
            <Field label="Justify Content">
              <SelectInput value={params.justify} onChange={(v) => update({ justify: v as JustifyContent })} options={[
                { value: "flex-start", label: "flex-start" },
                { value: "flex-end", label: "flex-end" },
                { value: "center", label: "center" },
                { value: "space-between", label: "space-between" },
                { value: "space-around", label: "space-around" },
                { value: "space-evenly", label: "space-evenly" },
              ]} />
            </Field>
            <Field label="Align Items">
              <SelectInput value={params.align} onChange={(v) => update({ align: v as AlignItems })} options={[
                { value: "stretch", label: "stretch" },
                { value: "flex-start", label: "flex-start" },
                { value: "flex-end", label: "flex-end" },
                { value: "center", label: "center" },
                { value: "baseline", label: "baseline" },
              ]} />
            </Field>
            <Field label="Flex Wrap">
              <SelectInput value={params.wrap} onChange={(v) => update({ wrap: v as FlexWrap })} options={[
                { value: "nowrap", label: "nowrap" },
                { value: "wrap", label: "wrap" },
                { value: "wrap-reverse", label: "wrap-reverse" },
              ]} />
            </Field>
            <div className="pt-1">
              <SliderInput label="Gap" value={params.gap} min={0} max={48} suffix="px" onChange={(v) => update({ gap: v })} />
            </div>
          </div>
        </Pane>

        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Live Preview
          </label>
          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6">
            <div
              className="min-h-[260px] rounded-xl border-2 border-dashed border-neutral-300 dark:border-neutral-700 p-4"
              style={{
                display: "flex",
                flexDirection: params.direction,
                justifyContent: params.justify,
                alignItems: params.align,
                flexWrap: params.wrap,
                gap: params.gap,
              }}
            >
              {BOXES.map((color, i) => (
                <div
                  key={i}
                  className="rounded-lg flex items-center justify-center text-white font-bold text-sm"
                  style={{
                    backgroundColor: color,
                    width: params.direction.startsWith("column") ? 64 : undefined,
                    height: params.direction.startsWith("column") ? 48 : undefined,
                    minWidth: params.direction.startsWith("row") ? 72 : undefined,
                    padding: params.align === "stretch" ? "0 16px" : "16px",
                    fontSize: 12,
                  }}
                >
                  {i + 1}
                </div>
              ))}
            </div>
          </div>
        </div>

        <CodeOutput value={css} filename="flexbox.css" label="Generated CSS" />
      </div>
    </ToolLayout>
  );
}