import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  RadioGroup,
  SliderInput,
  NumberInput,
  Pane,
  Field,
  PrimaryButton,
  CodeOutput,
  StatCard,
} from "../../../components/shared/kit";
import { RefreshCw } from "lucide-react";
import { generateRandomText } from "./logic";
import type { RandomTextOptions, RandomType } from "./logic";

export default function RandomTextTool() {
  const [opts, setOpts] = useState<RandomTextOptions>({
    type: "words",
    length: 5,
    count: 6,
    customCharset: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
  });
  const [output, setOutput] = useState(() => generateRandomText(opts));

  const generate = () => setOutput(generateRandomText(opts));

  const lines = output ? output.split("\n").length : 0;

  return (
    <ToolLayout
      toolId="random-text"
      title="Random Text Generator"
      description="Generate random word clusters, code strings, or alphanumeric sequences."
      category="text"
      onReset={() => {
        setOpts({ type: "words", length: 5, count: 6, customCharset: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" });
        setOutput(generateRandomText({ type: "words", length: 5, count: 6, customCharset: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" }));
      }}
      onLoadExample={() => {
        setOpts({ type: "hex", length: 32, count: 4, customCharset: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" });
        setOutput(generateRandomText({ type: "hex", length: 32, count: 4, customCharset: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" }));
      }}
    >
      <div className="space-y-4">
        <Pane title="Output Type">
          <RadioGroup
            name="random-type"
            value={opts.type}
            onChange={(v) => setOpts((o) => ({ ...o, type: v as RandomType }))}
            options={[
              { value: "words", label: "Readable Words" },
              { value: "alphanumeric", label: "Alphanumeric" },
              { value: "hex", label: "Hex" },
              { value: "numeric", label: "Numeric" },
              { value: "custom", label: "Custom Charset" },
            ]}
          />
        </Pane>

        <Pane title="Settings">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <SliderInput
              label={opts.type === "words" ? "Words per Line" : "Characters per Line"}
              value={opts.length}
              min={1}
              max={64}
              onChange={(length) => setOpts((o) => ({ ...o, length }))}
              suffix={opts.type === "words" ? " words" : " chars"}
            />
            <Field label="Number of Lines">
              <NumberInput
                value={opts.count}
                min={1}
                max={50}
                onChange={(e) => setOpts((o) => ({ ...o, count: Number(e.target.value) }))}
              />
            </Field>
          </div>
          {opts.type === "custom" && (
            <div className="pt-3">
              <Field label="Custom Charset" hint="Characters used for generation">
                <input
                  type="text"
                  value={opts.customCharset}
                  onChange={(e) => setOpts((o) => ({ ...o, customCharset: e.target.value }))}
                  className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
                />
              </Field>
            </div>
          )}
          <div className="pt-4">
            <PrimaryButton onClick={generate}>
              <RefreshCw className="w-3.5 h-3.5" />
              Generate
            </PrimaryButton>
          </div>
        </Pane>

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Lines" value={lines} accent="text-blue-600 dark:text-blue-400" />
          <StatCard label="Per Line" value={opts.length} />
          <StatCard
            label="Characters"
            value={output.length.toLocaleString()}
            accent="text-emerald-600 dark:text-emerald-400"
          />
        </div>

        <CodeOutput
          value={output}
          filename="random-text.txt"
          label="Random Output"
          emptyPlaceholder="Click Generate to create random text."
        />
      </div>
    </ToolLayout>
  );
}