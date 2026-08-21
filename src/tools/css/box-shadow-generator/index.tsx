import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { SliderInput, ToggleInput, SecondaryButton, CodeOutput } from "../../../components/shared/kit";
import type { ShadowLayer } from "./logic";
import { buildBoxShadow, newLayer, DEFAULT_LAYERS } from "./logic";
import { Plus, Trash2 } from "lucide-react";

export default function BoxShadowGeneratorTool() {
  const [layers, setLayers] = useState<ShadowLayer[]>(() => DEFAULT_LAYERS.map((l) => ({ ...l })));
  const [nextId, setNextId] = useState(2);

  const shadow = useMemo(() => buildBoxShadow(layers), [layers]);

  const updateLayer = (id: number, patch: Partial<ShadowLayer>) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const addLayer = () => {
    setLayers((prev) => [...prev, newLayer(nextId)]);
    setNextId((n) => n + 1);
  };

  const removeLayer = (id: number) => {
    setLayers((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));
  };

  return (
    <ToolLayout
      toolId="box-shadow-generator"
      title="CSS Box Shadow Generator"
      description="Interactive controls for multi-layer CSS box shadows with live preview."
      category="css"
      onReset={() => {
        setLayers(DEFAULT_LAYERS.map((l) => ({ ...l })));
        setNextId(2);
      }}
      onLoadExample={() => {
        setLayers([newLayer(1), { ...newLayer(2), offsetX: 0, offsetY: 0, blur: 40, spread: -6, color: "#3b82f6", opacity: 40, inset: false }]);
        setNextId(3);
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-3">
            {layers.map((layer, i) => (
              <div key={layer.id} className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                    Layer {i + 1}
                  </h3>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Color</label>
                    <input
                      type="color"
                      value={layer.color}
                      onChange={(e) => updateLayer(layer.id, { color: e.target.value })}
                      className="w-8 h-7 rounded-md cursor-pointer bg-transparent border border-neutral-200 dark:border-neutral-700"
                    />
                    <button
                      type="button"
                      onClick={() => removeLayer(layer.id)}
                      disabled={layers.length <= 1}
                      aria-label="Remove layer"
                      className="p-1.5 rounded-lg text-neutral-500 hover:text-red-500 hover:bg-neutral-200 dark:hover:bg-neutral-800 disabled:opacity-30 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  <SliderInput label="Offset X" value={layer.offsetX} min={-50} max={50} suffix="px" onChange={(v) => updateLayer(layer.id, { offsetX: v })} />
                  <SliderInput label="Offset Y" value={layer.offsetY} min={-50} max={50} suffix="px" onChange={(v) => updateLayer(layer.id, { offsetY: v })} />
                  <SliderInput label="Blur" value={layer.blur} min={0} max={100} suffix="px" onChange={(v) => updateLayer(layer.id, { blur: v })} />
                  <SliderInput label="Spread" value={layer.spread} min={-20} max={60} suffix="px" onChange={(v) => updateLayer(layer.id, { spread: v })} />
                  <SliderInput label="Opacity" value={layer.opacity} min={0} max={100} suffix="%" onChange={(v) => updateLayer(layer.id, { opacity: v })} />
                  <div className="pt-1">
                    <ToggleInput label="Inset (inner shadow)" checked={layer.inset} onChange={(v) => updateLayer(layer.id, { inset: v })} />
                  </div>
                </div>
              </div>
            ))}
            <SecondaryButton onClick={addLayer}>
              <Plus className="w-3.5 h-3.5" />
              Add Layer
            </SecondaryButton>
          </div>

          <div className="space-y-4">
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 flex items-center justify-center min-h-[280px]">
              <div
                className="w-40 h-40 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500"
                style={{ boxShadow: shadow }}
              />
            </div>
          </div>
        </div>

        <CodeOutput
          value={`box-shadow: ${shadow};`}
          filename="box-shadow.css"
          label="Generated CSS"
          emptyPlaceholder="Shadows will appear here."
        />
      </div>
    </ToolLayout>
  );
}