import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { Pane, SliderInput, Field, StatCard } from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { hexToHsl, hslToHex, clampHsl } from "./logic";
import type { HslColor } from "./logic";

const DEFAULT_HEX = "#3366FF";
const DEFAULT_HSL: HslColor = { h: 225, s: 100, l: 60 };

export default function HexToHslTool() {
  const [hex, setHex] = useState(DEFAULT_HEX);
  const [hsl, setHsl] = useState<HslColor>(DEFAULT_HSL);

  const parsed = hexToHsl(hex);
  const valid = parsed !== null;

  const handleHexChange = (value: string) => {
    setHex(value);
    const next = hexToHsl(value);
    if (next) setHsl(next);
  };

  const updateHsl = (patch: Partial<HslColor>) => {
    const next = clampHsl({ ...hsl, ...patch });
    setHsl(next);
    setHex(hslToHex(next));
  };

  return (
    <ToolLayout
      toolId="hex-to-hsl"
      title="HEX ↔ HSL Converter"
      description="Convert between HEX and Hue, Saturation, Lightness values. Edit either side and the other updates instantly."
      category="color"
      onReset={() => {
        setHex(DEFAULT_HEX);
        setHsl(DEFAULT_HSL);
      }}
      onLoadExample={() => {
        setHex("#F43F5E");
        setHsl({ h: 347, s: 92, l: 60 });
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Pane title="HEX" className="lg:col-span-1">
          <div className="space-y-4">
            <Field label="HEX Color">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={valid ? hex : DEFAULT_HEX}
                  onChange={(e) => handleHexChange(e.target.value)}
                  className="w-12 h-10 shrink-0 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={hex}
                  onChange={(e) => handleHexChange(e.target.value)}
                  spellCheck={false}
                  placeholder="#RRGGBB"
                  className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
                />
              </div>
            </Field>
            {!valid && (
              <p className="text-[11px] font-mono text-red-500">
                Enter a valid 3 or 6 digit HEX color.
              </p>
            )}
            <div className="flex items-center justify-between p-4 bg-neutral-100 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800">
              <div
                className="h-16 w-16 shrink-0 rounded-xl border border-neutral-200 dark:border-neutral-700"
                style={{ backgroundColor: hex }}
              />
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Preview
                </p>
                <p className="text-sm font-mono text-neutral-800 dark:text-neutral-100 mt-0.5">
                  {valid ? hex : "—"}
                </p>
              </div>
            </div>
          </div>
        </Pane>

        <Pane title="HSL Sliders" className="lg:col-span-2">
          <div className="space-y-5">
            <SliderInput
              label="Hue"
              value={hsl.h}
              min={0}
              max={360}
              suffix="°"
              onChange={(h) => updateHsl({ h })}
            />
            <SliderInput
              label="Saturation"
              value={hsl.s}
              min={0}
              max={100}
              suffix="%"
              onChange={(s) => updateHsl({ s })}
            />
            <SliderInput
              label="Lightness"
              value={hsl.l}
              min={0}
              max={100}
              suffix="%"
              onChange={(l) => updateHsl({ l })}
            />

            {valid && (
              <div className="grid grid-cols-3 gap-3">
                <StatCard label="Hue" value={`${hsl.h}°`} accent="text-rose-600 dark:text-rose-400" />
                <StatCard label="Saturation" value={`${hsl.s}%`} accent="text-emerald-600 dark:text-emerald-400" />
                <StatCard label="Lightness" value={`${hsl.l}%`} accent="text-sky-600 dark:text-sky-400" />
              </div>
            )}

            <div className="flex items-center justify-between gap-3 p-3 bg-neutral-100 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Synced HEX
                </p>
                <p className="text-sm font-mono text-neutral-800 dark:text-neutral-100 mt-0.5">
                  {hex}
                </p>
              </div>
              <CopyButton value={hex} label="" className="!px-2 shrink-0" />
            </div>
          </div>
        </Pane>
      </div>
    </ToolLayout>
  );
}