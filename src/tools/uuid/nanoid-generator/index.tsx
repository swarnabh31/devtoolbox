import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  NumberInput,
  SelectInput,
  TextInput,
  ToggleInput,
  PrimaryButton,
  Pane,
  Field,
  CodeOutput,
} from "../../../components/shared/kit";
import { RefreshCw } from "lucide-react";
import { generateNanoids } from "./logic";
import type { NanoidAlphabet, NanoidOptions } from "./logic";

const DEFAULT_OPTS: NanoidOptions = {
  count: 5,
  length: 21,
  alphabet: "urlSafe",
  customAlphabet: "",
  uppercase: false,
};

export default function NanoidGeneratorTool() {
  const [opts, setOpts] = useState<NanoidOptions>(DEFAULT_OPTS);
  const [ids, setIds] = useState<string[]>(() => generateNanoids(DEFAULT_OPTS));

  const handleGenerate = () => setIds(generateNanoids(opts));

  return (
    <ToolLayout
      toolId="nanoid-generator"
      title="NanoID Generator"
      description="Generate compact, URL-friendly unique string IDs."
      category="uuid"
      onReset={() => {
        setOpts(DEFAULT_OPTS);
        setIds(generateNanoids(DEFAULT_OPTS));
      }}
      onLoadExample={() => {
        const ex: NanoidOptions = { ...DEFAULT_OPTS, count: 8, length: 12, alphabet: "hex" };
        setOpts(ex);
        setIds(generateNanoids(ex));
      }}
    >
      <div className="space-y-4">
        <Pane title="Options">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Field label="Count (1-500)">
              <NumberInput
                min={1}
                max={500}
                value={opts.count}
                onChange={(e) => setOpts((o) => ({ ...o, count: parseInt(e.target.value) || 1 }))}
              />
            </Field>
            <Field label="Length" hint="Default 21 (122 bits)">
              <NumberInput
                min={1}
                max={256}
                value={opts.length}
                onChange={(e) => setOpts((o) => ({ ...o, length: parseInt(e.target.value) || 1 }))}
              />
            </Field>
            <Field label="Alphabet">
              <SelectInput
                value={opts.alphabet}
                onChange={(v) => setOpts((o) => ({ ...o, alphabet: v as NanoidAlphabet }))}
                options={[
                  { value: "urlSafe", label: "URL-safe (A-Za-z0-9_-)" },
                  { value: "numeric", label: "Numeric (0-9)" },
                  { value: "hex", label: "Hex (0-9a-f)" },
                  { value: "custom", label: "Custom…" },
                ]}
              />
            </Field>
            <div className="flex flex-col justify-end gap-3">
              <ToggleInput
                label="Uppercase output"
                checked={opts.uppercase}
                onChange={(v) => setOpts((o) => ({ ...o, uppercase: v }))}
              />
            </div>
          </div>

          {opts.alphabet === "custom" && (
            <div className="pt-4">
              <Field label="Custom Alphabet" hint="Must not be empty">
                <TextInput
                  value={opts.customAlphabet}
                  onChange={(e) => setOpts((o) => ({ ...o, customAlphabet: e.target.value }))}
                  placeholder="e.g. ABCDEF0123456789"
                />
              </Field>
            </div>
          )}

          <div className="pt-4">
            <PrimaryButton
              onClick={handleGenerate}
              disabled={opts.alphabet === "custom" && opts.customAlphabet.length === 0}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Generate IDs
            </PrimaryButton>
          </div>
        </Pane>

        <CodeOutput
          value={ids.join("\n")}
          filename="nanoids.txt"
          label={`Generated NanoIDs (${ids.length})`}
          emptyPlaceholder="Provide a non-empty alphabet and press Generate."
        />
      </div>
    </ToolLayout>
  );
}