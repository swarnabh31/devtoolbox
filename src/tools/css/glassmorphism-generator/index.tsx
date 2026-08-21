import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { SliderInput, CodeOutput, Pane, Field } from "../../../components/shared/kit";
import type { GlassParams } from "./logic";
import { buildGlassCss, buildGlassCssString, DEFAULT_PARAMS } from "./logic";

export default function GlassmorphismGeneratorTool() {
  const [params, setParams] = useState<GlassParams>({ ...DEFAULT_PARAMS });

  const parts = useMemo(() => buildGlassCss(params), [params]);
  const css = useMemo(() => buildGlassCssString(parts), [parts]);

  const update = (patch: Partial<GlassParams>) => setParams((p) => ({ ...p, ...patch }));

  return (
    <ToolLayout
      toolId="glassmorphism-generator"
      title="Glassmorphism UI Generator"
      description="Backdrop-filter blur, transparency, and border builder for glass cards."
      category="css"
      onReset={() => setParams({ ...DEFAULT_PARAMS })}
      onLoadExample={() => setParams({ blur: 24, opacity: 12, borderOpacity: 30, saturation: 180, color: "#ffffff", radius: 28 })}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-4">
            <Pane title="Glass Controls" className="space-y-4">
              <SliderInput label="Backdrop Blur" value={params.blur} min={0} max={40} suffix="px" onChange={(v) => update({ blur: v })} />
              <SliderInput label="Background Opacity" value={params.opacity} min={0} max={100} suffix="%" onChange={(v) => update({ opacity: v })} />
              <SliderInput label="Border Opacity" value={params.borderOpacity} min={0} max={100} suffix="%" onChange={(v) => update({ borderOpacity: v })} />
              <SliderInput label="Saturation" value={params.saturation} min={0} max={300} suffix="%" onChange={(v) => update({ saturation: v })} />
              <SliderInput label="Corner Radius" value={params.radius} min={0} max={40} suffix="px" onChange={(v) => update({ radius: v })} />
              <Field label="Glass Tint Color">
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={params.color}
                    onChange={(e) => update({ color: e.target.value })}
                    className="w-10 h-9 rounded-lg cursor-pointer bg-transparent border border-neutral-200 dark:border-neutral-700"
                  />
                  <span className="text-xs font-mono text-neutral-500">{params.color}</span>
                </div>
              </Field>
            </Pane>
          </div>

          <div className="space-y-4">
            <div className="relative rounded-2xl overflow-hidden min-h-[320px] border border-neutral-200 dark:border-neutral-800">
              <div className="absolute inset-0 bg-gradient-to-br from-rose-400 via-orange-300 to-indigo-500" />
              <div className="absolute top-10 left-8 w-24 h-24 rounded-full bg-yellow-300/80 blur-xl" />
              <div className="absolute bottom-12 right-10 w-32 h-32 rounded-full bg-fuchsia-500/70 blur-2xl" />
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <div
                  className="w-64 p-5 shadow-2xl"
                  style={{
                    background: parts.background,
                    backdropFilter: parts.backdropFilter,
                    WebkitBackdropFilter: parts.webkitBackdropFilter,
                    border: parts.border,
                    borderRadius: parts.borderRadius,
                  }}
                >
                  <h3 className="text-white font-bold text-sm mb-1">Glass Card</h3>
                  <p className="text-white/80 text-xs leading-relaxed">
                    Frosted panel with blur({params.blur}px) and {params.saturation}% saturation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <CodeOutput value={css} filename="glassmorphism.css" label="Generated CSS" />
      </div>
    </ToolLayout>
  );
}