import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  Pane,
  SelectInput,
  SliderInput,
  PrimaryButton,
  Field,
} from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { Palette } from "lucide-react";
import { generatePalette, parseHex } from "./logic";
import type { PaletteColor, PaletteScheme } from "./logic";

const DEFAULT_HEX = "#3B82F6";

export default function PaletteGeneratorTool() {
  const [baseHex, setBaseHex] = useState(DEFAULT_HEX);
  const [scheme, setScheme] = useState<string>("complementary");
  const [monoCount, setMonoCount] = useState(5);
  const [palette, setPalette] = useState<PaletteColor[]>(() =>
    generatePalette(DEFAULT_HEX, "complementary", 5)
  );

  const valid = parseHex(baseHex) !== null;

  const handleGenerate = () => {
    if (!valid) return;
    setPalette(generatePalette(baseHex, scheme as PaletteScheme, monoCount));
  };

  const reset = () => {
    setBaseHex(DEFAULT_HEX);
    setScheme("complementary");
    setMonoCount(5);
    setPalette(generatePalette(DEFAULT_HEX, "complementary", 5));
  };

  const loadExample = () => {
    setBaseHex("#10B981");
    setScheme("triadic");
    setMonoCount(5);
    setPalette(generatePalette("#10B981", "triadic", 5));
  };

  return (
    <ToolLayout
      toolId="palette-generator"
      title="Color Palette Generator"
      description="Generate harmonious complementary, analogous, and triadic color schemes from any base color."
      category="color"
      onReset={reset}
      onLoadExample={loadExample}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Pane title="Base Color" className="lg:col-span-1">
          <div className="space-y-4">
            <Field label="Base Color">
              <div className="flex gap-2">
                <input
                  type="color"
                  value={parseHex(baseHex) ? baseHex : DEFAULT_HEX}
                  onChange={(e) => setBaseHex(e.target.value)}
                  className="w-12 h-10 shrink-0 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={baseHex}
                  onChange={(e) => setBaseHex(e.target.value)}
                  spellCheck={false}
                  className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
                />
              </div>
            </Field>

            <Field label="Scheme">
              <SelectInput
                value={scheme}
                onChange={setScheme}
                options={[
                  { value: "complementary", label: "Complementary" },
                  { value: "analogous", label: "Analogous" },
                  { value: "triadic", label: "Triadic" },
                  { value: "split-complementary", label: "Split-complementary" },
                  { value: "monochromatic", label: "Monochromatic" },
                ]}
              />
            </Field>

            {scheme === "monochromatic" && (
              <SliderInput
                label="Number of Shades"
                value={monoCount}
                min={2}
                max={10}
                onChange={setMonoCount}
              />
            )}

            <PrimaryButton
              onClick={handleGenerate}
              disabled={!valid}
              className="w-full justify-center"
            >
              <Palette className="w-3.5 h-3.5" />
              Generate Palette
            </PrimaryButton>

            {!valid && (
              <p className="text-[11px] font-mono text-red-500">
                Enter a valid 3 or 6 digit HEX color.
              </p>
            )}
          </div>
        </Pane>

        <Pane
          title="Generated Palette"
          className="lg:col-span-2"
          actions={
            <CopyButton
              value={palette.map((c) => c.hex).join("\n")}
              label="Copy All"
            />
          }
        >
          {palette.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {palette.map((c, i) => (
                <div
                  key={`${c.hex}-${i}`}
                  className="rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-white dark:bg-neutral-800"
                >
                  <div
                    className="h-20 w-full"
                    style={{ backgroundColor: c.hex }}
                  />
                  <div className="p-2.5 space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">
                      {c.label}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-neutral-800 dark:text-neutral-200">
                        {c.hex}
                      </span>
                      <CopyButton value={c.hex} label="" className="!px-2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-500">
              Pick a valid base color and press Generate Palette.
            </p>
          )}
        </Pane>
      </div>
    </ToolLayout>
  );
}