import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { NumberInput, ToggleInput, PrimaryButton, Pane, Field, CodeOutput } from "../../../components/shared/kit";
import { RefreshCw } from "lucide-react";
import { generateUlids } from "./logic";
import type { UlidOptions } from "./logic";

const DEFAULT_OPTS: UlidOptions = { count: 5, uppercase: true, monotonic: true };

export default function UlidGeneratorTool() {
  const [opts, setOpts] = useState<UlidOptions>(DEFAULT_OPTS);
  const [ulids, setUlids] = useState<string[]>(() => generateUlids(DEFAULT_OPTS));

  const handleGenerate = () => setUlids(generateUlids(opts));

  return (
    <ToolLayout
      toolId="ulid-generator"
      title="ULID Generator"
      description="Generate Universally Unique Lexicographically Sortable Identifiers."
      category="uuid"
      onReset={() => {
        setOpts(DEFAULT_OPTS);
        setUlids(generateUlids(DEFAULT_OPTS));
      }}
      onLoadExample={() => {
        const ex: UlidOptions = { count: 10, uppercase: false, monotonic: false };
        setOpts(ex);
        setUlids(generateUlids(ex));
      }}
    >
      <div className="space-y-4">
        <Pane title="Options">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Count (1-500)">
              <NumberInput
                min={1}
                max={500}
                value={opts.count}
                onChange={(e) => setOpts((o) => ({ ...o, count: parseInt(e.target.value) || 1 }))}
              />
            </Field>
            <div className="flex flex-col justify-end gap-3">
              <ToggleInput
                label="Uppercase (Crockford base32)"
                checked={opts.uppercase}
                onChange={(v) => setOpts((o) => ({ ...o, uppercase: v }))}
                hint="Lowercase IDs are smaller but still valid."
              />
              <ToggleInput
                label="Monotonically increasing"
                checked={opts.monotonic}
                onChange={(v) => setOpts((o) => ({ ...o, monotonic: v }))}
                hint="Guarantees sort order within the same millisecond."
              />
            </div>
          </div>
          <div className="pt-4">
            <PrimaryButton onClick={handleGenerate}>
              <RefreshCw className="w-3.5 h-3.5" />
              Generate ULIDs
            </PrimaryButton>
          </div>
        </Pane>

        <CodeOutput
          value={ulids.join("\n")}
          filename="ulids.txt"
          label={`Generated ULIDs (${ulids.length})`}
          emptyPlaceholder="Press Generate to create ULIDs."
        />
      </div>
    </ToolLayout>
  );
}