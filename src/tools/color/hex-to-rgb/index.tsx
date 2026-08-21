import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  Pane,
  SliderInput,
  Field,
  StatCard,
} from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { convertHex } from "./logic";
import type { HexToRgbResult } from "./logic";

const DEFAULT_HEX = "#3B82F6";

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

export default function HexToRgbTool() {
  const [hex, setHex] = useState(DEFAULT_HEX);
  const [opacity, setOpacity] = useState(100);

  const result: HexToRgbResult = convertHex(hex, opacity);

  return (
    <ToolLayout
      toolId="hex-to-rgb"
      title="HEX to RGB Converter"
      description="Convert HEX codes to RGB/RGBA values with a live opacity slider, plus HSL and extended HEX outputs."
      category="color"
      onReset={() => {
        setHex(DEFAULT_HEX);
        setOpacity(100);
      }}
      onLoadExample={() => {
        setHex("#F59E0B");
        setOpacity(65);
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Pane title="HEX Input" className="lg:col-span-1">
          <div className="space-y-4">
            <Field label="HEX Color">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={result.valid ? result.hex : DEFAULT_HEX}
                  onChange={(e) => setHex(e.target.value)}
                  className="w-12 h-10 shrink-0 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={hex}
                  onChange={(e) => setHex(e.target.value)}
                  spellCheck={false}
                  placeholder="#RRGGBBAA"
                  className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
                />
              </div>
            </Field>

            <SliderInput
              label="Opacity"
              value={opacity}
              min={0}
              max={100}
              suffix="%"
              onChange={setOpacity}
            />

            <CopyButton
              value={
                result.valid
                  ? [result.rgb, result.rgba, result.hsl, result.hex, opacity < 100 ? result.hex8 : ""]
                      .filter(Boolean)
                      .join("\n")
                  : ""
              }
              label="Copy All"
              className="w-full justify-center"
            />

            {!result.valid && (
              <p className="text-[11px] font-mono text-red-500">{result.error}</p>
            )}
          </div>
        </Pane>

        <Pane title="Converted Values" className="lg:col-span-2">
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-4 bg-neutral-100 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800">
              <div
                className="h-16 w-16 shrink-0 rounded-xl border border-neutral-200 dark:border-neutral-700"
                style={{ backgroundColor: result.valid ? result.hex : "#ffffff" }}
              />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Preview
                </p>
                <p className="text-sm font-mono text-neutral-800 dark:text-neutral-100 truncate">
                  {result.valid ? result.hex : "—"}
                </p>
                {result.valid && opacity < 100 && (
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Rendered at {result.a * 100}% opacity
                  </p>
                )}
              </div>
            </div>

            {result.valid ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <OutputRow label="RGB" value={result.rgb} />
                <OutputRow label="RGBA" value={result.rgba} />
                <OutputRow label="HSL" value={result.hsl} />
                <OutputRow label="HEX" value={result.hex} />
                {opacity < 100 && (
                  <div className="sm:col-span-2">
                    <OutputRow label="HEX with Alpha" value={result.hex8} />
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-neutral-500">
                Enter a valid HEX value to see conversions.
              </p>
            )}
          </div>
        </Pane>
      </div>

      {result.valid && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <StatCard label="Red" value={result.r} />
          <StatCard label="Green" value={result.g} />
          <StatCard label="Blue" value={result.b} />
          <StatCard label="Alpha" value={result.a} />
        </div>
      )}
    </ToolLayout>
  );
}