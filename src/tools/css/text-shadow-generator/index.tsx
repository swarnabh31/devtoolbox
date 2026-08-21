import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { SliderInput, TextInput, CodeOutput, Pane, Field } from "../../../components/shared/kit";
import type { TextShadowParams } from "./logic";
import { buildTextShadow, DEFAULT_PARAMS } from "./logic";

export default function TextShadowGeneratorTool() {
  const [params, setParams] = useState<TextShadowParams>({ ...DEFAULT_PARAMS });
  const [text, setText] = useState("Shadow me");

  const shadow = useMemo(() => buildTextShadow(params), [params]);

  const update = (patch: Partial<TextShadowParams>) => setParams((p) => ({ ...p, ...patch }));

  return (
    <ToolLayout
      toolId="text-shadow-generator"
      title="CSS Text Shadow Generator"
      description="Visual designer for CSS text shadows and glowing typography."
      category="css"
      onReset={() => {
        setParams({ ...DEFAULT_PARAMS });
        setText("Shadow me");
      }}
      onLoadExample={() => {
        setParams({ offsetX: 0, offsetY: 0, blur: 24, color: "#22d3ee", opacity: 90 });
        setText("Glow effect");
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-4">
            <Pane title="Shadow Controls" className="space-y-4">
              <SliderInput label="Offset X" value={params.offsetX} min={-20} max={20} suffix="px" onChange={(v) => update({ offsetX: v })} />
              <SliderInput label="Offset Y" value={params.offsetY} min={-20} max={20} suffix="px" onChange={(v) => update({ offsetY: v })} />
              <SliderInput label="Blur" value={params.blur} min={0} max={60} suffix="px" onChange={(v) => update({ blur: v })} />
              <SliderInput label="Opacity" value={params.opacity} min={0} max={100} suffix="%" onChange={(v) => update({ opacity: v })} />
              <Field label="Shadow Color">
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
              <Field label="Preview Text">
                <TextInput value={text} onChange={(e) => setText(e.target.value)} placeholder="Type something…" />
              </Field>
            </Pane>
          </div>

          <div className="space-y-4">
            <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 rounded-2xl p-6 flex items-center justify-center min-h-[280px]">
              <p
                className="text-4xl font-extrabold text-white text-center break-words max-w-full"
                style={{ textShadow: shadow }}
              >
                {text || " "}
              </p>
            </div>
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4">
              <p className="text-xs font-mono text-blue-600 dark:text-blue-400 break-all">{shadow}</p>
            </div>
          </div>
        </div>

        <CodeOutput
          value={`text-shadow: ${shadow};`}
          filename="text-shadow.css"
          label="Generated CSS"
        />
      </div>
    </ToolLayout>
  );
}