import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { SliderInput, SelectInput, SecondaryButton, CodeOutput, Pane, Field } from "../../../components/shared/kit";
import type { GradientParams, GradientType } from "./logic";
import { buildGradient, newStop, DEFAULT_PARAMS } from "./logic";
import { Plus, X } from "lucide-react";

export default function GradientGeneratorTool() {
  const [params, setParams] = useState<GradientParams>(() => ({
    ...DEFAULT_PARAMS,
    stops: DEFAULT_PARAMS.stops.map((s) => ({ ...s })),
  }));
  const [nextId, setNextId] = useState(4);

  const gradient = useMemo(() => buildGradient(params), [params]);

  const update = (patch: Partial<GradientParams>) => setParams((p) => ({ ...p, ...patch }));

  const updateStop = (id: number, patch: Partial<{ color: string; position: number }>) => {
    setParams((p) => ({ ...p, stops: p.stops.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
  };

  const addStop = () => {
    if (params.stops.length >= 5) return;
    setParams((p) => ({ ...p, stops: [...p.stops, newStop(nextId)] }));
    setNextId((n) => n + 1);
  };

  const removeStop = (id: number) => {
    setParams((p) => (p.stops.length > 2 ? { ...p, stops: p.stops.filter((s) => s.id !== id) } : p));
  };

  return (
    <ToolLayout
      toolId="gradient-generator"
      title="CSS Gradient Generator"
      description="Linear, radial, and conic gradient builder with multi-stop support."
      category="css"
      onReset={() => {
        setParams({ ...DEFAULT_PARAMS, stops: DEFAULT_PARAMS.stops.map((s) => ({ ...s })) });
        setNextId(4);
      }}
      onLoadExample={() => {
        setParams({ type: "conic", angle: 45, stops: [
          { id: 1, color: "#f59e0b", position: 0 },
          { id: 2, color: "#ef4444", position: 25 },
          { id: 3, color: "#8b5cf6", position: 50 },
          { id: 4, color: "#0ea5e9", position: 75 },
          { id: 5, color: "#10b981", position: 100 },
        ] });
        setNextId(6);
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-4">
            <Pane title="Gradient Settings" className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Gradient Type">
                  <SelectInput
                    value={params.type}
                    onChange={(v) => update({ type: v as GradientType })}
                    options={[
                      { value: "linear", label: "Linear" },
                      { value: "radial", label: "Radial" },
                      { value: "conic", label: "Conic" },
                    ]}
                  />
                </Field>
                <SliderInput
                  label="Angle"
                  value={params.angle}
                  min={0}
                  max={360}
                  suffix="°"
                  onChange={(v) => update({ angle: v })}
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                    Color Stops ({params.stops.length})
                  </h3>
                  <SecondaryButton onClick={addStop} disabled={params.stops.length >= 5}>
                    <Plus className="w-3.5 h-3.5" />
                    Add Stop
                  </SecondaryButton>
                </div>
                {params.stops.map((stop) => (
                  <div key={stop.id} className="flex items-center gap-3 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl px-3 py-2">
                    <input
                      type="color"
                      value={stop.color}
                      onChange={(e) => updateStop(stop.id, { color: e.target.value })}
                      className="w-9 h-8 rounded-md cursor-pointer bg-transparent border border-neutral-200 dark:border-neutral-700 shrink-0"
                    />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={stop.position}
                      onChange={(e) => updateStop(stop.id, { position: Number(e.target.value) })}
                      className="flex-1 accent-blue-600 cursor-pointer"
                      aria-label={`Stop position ${stop.position}%`}
                    />
                    <span className="text-xs font-mono text-neutral-500 w-10 text-right">{stop.position}%</span>
                    <button
                      type="button"
                      onClick={() => removeStop(stop.id)}
                      disabled={params.stops.length <= 2}
                      aria-label="Remove stop"
                      className="p-1 rounded-md text-neutral-400 hover:text-red-500 disabled:opacity-30 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </Pane>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl p-6 flex items-center justify-center min-h-[300px] border border-neutral-200 dark:border-neutral-800" style={{ background: gradient }}>
              <span className="text-white text-xs font-mono bg-black/25 px-3 py-1.5 rounded-lg backdrop-blur">
                {params.type}
              </span>
            </div>
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
              <p className="text-xs font-mono text-blue-600 dark:text-blue-400 break-all">{gradient}</p>
            </div>
          </div>
        </div>

        <CodeOutput
          value={`background: ${gradient};`}
          filename="gradient.css"
          label="Generated CSS"
        />
      </div>
    </ToolLayout>
  );
}