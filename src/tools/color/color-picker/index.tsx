import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { Pane, SliderInput, Field, StatCard } from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import {
  colorStateFromRgb,
  colorStateFromHsl,
  colorStateFromHex,
} from "./logic";
import type { ColorPickerState, HslColor, RgbColor } from "./logic";

const DEFAULT: ColorPickerState = colorStateFromHex("#3366FF")!;

interface OutputRowProps {
  label: string;
  value: string;
}

function OutputRow({ label, value }: OutputRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 p-3 bg-neutral-100 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          {label}
        </p>
        <p className="text-xs font-mono text-neutral-800 dark:text-neutral-100 truncate mt-0.5">
          {value}
        </p>
      </div>
      <CopyButton value={value} label="" className="!px-2 shrink-0" />
    </div>
  );
}

export default function ColorPickerTool() {
  const [hexText, setHexText] = useState(DEFAULT.hex);
  const [state, setState] = useState<ColorPickerState>(DEFAULT);

  const applyRgb = (rgb: RgbColor) => {
    const next = colorStateFromRgb(rgb);
    setState(next);
    setHexText(next.hex);
  };

  const applyHsl = (hsl: HslColor) => {
    const next = colorStateFromHsl(hsl);
    setState(next);
    setHexText(next.hex);
  };

  const applyHex = (value: string) => {
    setHexText(value);
    const next = colorStateFromHex(value);
    if (next) setState(next);
  };

  const rgb = state.rgb;
  const cmyk = state.cmyk;

  return (
    <ToolLayout
      toolId="color-picker"
      title="Color Picker"
      description="Interactive color picker with bidirectional HSL, RGB, HEX, and CMYK outputs."
      category="color"
      onReset={() => {
        setHexText(DEFAULT.hex);
        setState(DEFAULT);
      }}
      onLoadExample={() => applyHex("#F43F5E")}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Pane title="Pick Color">
          <div className="space-y-4">
            <Field label="Color">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={state.hex}
                  onChange={(e) => applyHex(e.target.value)}
                  className="w-12 h-10 shrink-0 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={hexText}
                  onChange={(e) => applyHex(e.target.value)}
                  spellCheck={false}
                  placeholder="#RRGGBB"
                  className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
                />
              </div>
            </Field>
            {hexText !== state.hex && (
              <p className="text-[11px] font-mono text-red-500">
                Invalid HEX — using last valid color.
              </p>
            )}

            <div className="h-24 rounded-2xl border border-neutral-200 dark:border-neutral-700"
              style={{ backgroundColor: state.hex }}
            />

            <div className="grid grid-cols-3 gap-3">
              <StatCard label="HEX" value={state.hex} accent="text-purple-600 dark:text-purple-400" />
              <StatCard label="RGB" value={`${rgb.r}, ${rgb.g}, ${rgb.b}`} accent="text-blue-600 dark:text-blue-400" />
              <StatCard label="HSL" value={`${state.hsl.h}°, ${state.hsl.s}%, ${state.hsl.l}%`} accent="text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </Pane>

        <Pane title="Channels">
          <div className="space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                RGB
              </p>
              <SliderInput
                label="Red"
                value={rgb.r}
                min={0}
                max={255}
                onChange={(r) => applyRgb({ ...rgb, r })}
              />
              <SliderInput
                label="Green"
                value={rgb.g}
                min={0}
                max={255}
                onChange={(g) => applyRgb({ ...rgb, g })}
              />
              <SliderInput
                label="Blue"
                value={rgb.b}
                min={0}
                max={255}
                onChange={(b) => applyRgb({ ...rgb, b })}
              />
            </div>

            <div className="space-y-3 pt-2 border-t border-neutral-200 dark:border-neutral-800">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                HSL
              </p>
              <SliderInput
                label="Hue"
                value={state.hsl.h}
                min={0}
                max={360}
                suffix="°"
                onChange={(h) => applyHsl({ ...state.hsl, h })}
              />
              <SliderInput
                label="Saturation"
                value={state.hsl.s}
                min={0}
                max={100}
                suffix="%"
                onChange={(s) => applyHsl({ ...state.hsl, s })}
              />
              <SliderInput
                label="Lightness"
                value={state.hsl.l}
                min={0}
                max={100}
                suffix="%"
                onChange={(l) => applyHsl({ ...state.hsl, l })}
              />
            </div>
          </div>
        </Pane>

        <Pane title="Outputs" className="lg:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <OutputRow label="HEX" value={state.hex} />
            <OutputRow label="RGB" value={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} />
            <OutputRow
              label="HSL"
              value={`hsl(${state.hsl.h}, ${state.hsl.s}%, ${state.hsl.l}%)`}
            />
            <OutputRow
              label="CMYK"
              value={`cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`}
            />
          </div>
        </Pane>
      </div>
    </ToolLayout>
  );
}