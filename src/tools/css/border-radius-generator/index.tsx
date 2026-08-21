import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { SliderInput, SelectInput, SecondaryButton, CodeOutput, Pane, Field } from "../../../components/shared/kit";
import type { RadiusParams, RadiusUnit } from "./logic";
import { buildBorderRadius, randomBlobCorners, DEFAULT_PARAMS } from "./logic";
import { Dices } from "lucide-react";

export default function BorderRadiusGeneratorTool() {
  const [params, setParams] = useState<RadiusParams>({ ...DEFAULT_PARAMS });

  const radius = useMemo(() => buildBorderRadius(params), [params]);
  const max = params.unit === "%" ? 50 : 250;

  const update = (patch: Partial<RadiusParams>) => setParams((p) => ({ ...p, ...patch }));

  const handleBlob = () => {
    const corners = randomBlobCorners();
    setParams((p) => ({ ...p, unit: "%", ...corners }));
  };

  return (
    <ToolLayout
      toolId="border-radius-generator"
      title="Border Radius & Fancy Blob Generator"
      description="Visual corner radius slider and non-uniform organic shape builder."
      category="css"
      onReset={() => setParams({ ...DEFAULT_PARAMS })}
      onLoadExample={() => setParams({ topLeft: 62, topRight: 18, bottomRight: 70, bottomLeft: 22, unit: "%" })}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-4">
            <Pane title="Corner Controls" className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                <SliderInput label="Top Left" value={params.topLeft} min={0} max={max} suffix={params.unit} onChange={(v) => update({ topLeft: v })} />
                <SliderInput label="Top Right" value={params.topRight} min={0} max={max} suffix={params.unit} onChange={(v) => update({ topRight: v })} />
                <SliderInput label="Bottom Right" value={params.bottomRight} min={0} max={max} suffix={params.unit} onChange={(v) => update({ bottomRight: v })} />
                <SliderInput label="Bottom Left" value={params.bottomLeft} min={0} max={max} suffix={params.unit} onChange={(v) => update({ bottomLeft: v })} />
              </div>
              <Field label="Radius Unit">
                <SelectInput
                  value={params.unit}
                  onChange={(v) => {
                    const unit = v as RadiusUnit;
                    setParams((p) => ({
                      ...p,
                      unit,
                      topLeft: unit === "%" ? Math.min(p.topLeft, 50) : Math.min(p.topLeft, 250),
                      topRight: unit === "%" ? Math.min(p.topRight, 50) : Math.min(p.topRight, 250),
                      bottomRight: unit === "%" ? Math.min(p.bottomRight, 50) : Math.min(p.bottomRight, 250),
                      bottomLeft: unit === "%" ? Math.min(p.bottomLeft, 50) : Math.min(p.bottomLeft, 250),
                    }));
                  }}
                  options={[
                    { value: "px", label: "Pixels (px)" },
                    { value: "%", label: "Percent (%)" },
                  ]}
                />
              </Field>
              <SecondaryButton onClick={handleBlob}>
                <Dices className="w-3.5 h-3.5" />
                Random Blob Shape
              </SecondaryButton>
            </Pane>
          </div>

          <div className="space-y-4">
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 flex items-center justify-center min-h-[280px]">
              <div
                className="w-56 h-56 bg-gradient-to-br from-emerald-400 to-teal-600"
                style={{ borderRadius: radius }}
              />
            </div>
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
              <p className="text-xs font-mono text-blue-600 dark:text-blue-400 break-all">{radius}</p>
            </div>
          </div>
        </div>

        <CodeOutput
          value={`border-radius: ${radius};`}
          filename="border-radius.css"
          label="Generated CSS"
        />
      </div>
    </ToolLayout>
  );
}