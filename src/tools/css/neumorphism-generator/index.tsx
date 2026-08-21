import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { SliderInput, RadioGroup, CodeOutput, Pane } from "../../../components/shared/kit";
import type { NeumorphParams } from "./logic";
import { buildNeumorphShadow, neumorphBackground, DEFAULT_PARAMS } from "./logic";

export default function NeumorphismGeneratorTool() {
  const [params, setParams] = useState<NeumorphParams>({ ...DEFAULT_PARAMS });

  const shadow = useMemo(() => buildNeumorphShadow(params), [params]);
  const background = neumorphBackground(params.lightMode);
  const update = (patch: Partial<NeumorphParams>) => setParams((p) => ({ ...p, ...patch }));

  return (
    <ToolLayout
      toolId="neumorphism-generator"
      title="Neumorphism Soft UI Generator"
      description="Dual light/dark shadow calculator for soft extruded UI components."
      category="css"
      onReset={() => setParams({ ...DEFAULT_PARAMS })}
      onLoadExample={() => setParams({ distance: 12, blur: 24, intensity: 75, lightMode: false, rounded: true })}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-4">
            <Pane title="Soft UI Controls" className="space-y-4">
              <SliderInput label="Distance" value={params.distance} min={1} max={30} suffix="px" onChange={(v) => update({ distance: v })} />
              <SliderInput label="Blur" value={params.blur} min={0} max={40} suffix="px" onChange={(v) => update({ blur: v })} />
              <SliderInput label="Intensity" value={params.intensity} min={0} max={100} suffix="%" onChange={(v) => update({ intensity: v })} />
              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5">Background</label>
                <RadioGroup
                  name="neu-bg"
                  value={params.lightMode ? "light" : "dark"}
                  onChange={(v) => update({ lightMode: v === "light" })}
                  options={[
                    { value: "light", label: "Light" },
                    { value: "dark", label: "Dark" },
                  ]}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5">Shape</label>
                <RadioGroup
                  name="neu-shape"
                  value={params.rounded ? "rounded" : "square"}
                  onChange={(v) => update({ rounded: v === "rounded" })}
                  options={[
                    { value: "rounded", label: "Rounded button" },
                    { value: "square", label: "Square" },
                  ]}
                />
              </div>
            </Pane>
          </div>

          <div className="space-y-4">
            <div
              className="rounded-2xl p-6 flex items-center justify-center min-h-[320px] border border-neutral-200 dark:border-neutral-800 transition-colors"
              style={{ backgroundColor: background }}
            >
              <button
                type="button"
                className={`w-44 h-44 flex flex-col items-center justify-center gap-1 transition-all ${params.rounded ? "rounded-full" : "rounded-2xl"}`}
                style={{
                  backgroundColor: background,
                  boxShadow: shadow,
                }}
              >
                <span className={`text-2xl font-bold ${params.lightMode ? "text-neutral-700" : "text-neutral-200"}`}>Soft</span>
                <span className={`text-[11px] ${params.lightMode ? "text-neutral-500" : "text-neutral-400"}`}>UI element</span>
              </button>
            </div>
          </div>
        </div>

        <CodeOutput
          value={`background: ${background};\nbox-shadow: ${shadow};`}
          filename="neumorphism.css"
          label="Generated CSS"
        />
      </div>
    </ToolLayout>
  );
}