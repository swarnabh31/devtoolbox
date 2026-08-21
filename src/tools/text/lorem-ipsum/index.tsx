import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  SelectInput,
  NumberInput,
  ToggleInput,
  Pane,
  Field,
  PrimaryButton,
  CodeOutput,
  StatCard,
} from "../../../components/shared/kit";
import { Sparkles } from "lucide-react";
import { generateLorem } from "./logic";
import type { LoremUnit } from "./logic";

export default function LoremIpsumTool() {
  const [unit, setUnit] = useState<LoremUnit>("paragraphs");
  const [count, setCount] = useState(3);
  const [includeOpening, setIncludeOpening] = useState(true);
  const [output, setOutput] = useState(() => generateLorem("paragraphs", 3, true));

  const generate = () => setOutput(generateLorem(unit, count, includeOpening));

  const wordCount = output.trim() ? output.trim().split(/\s+/).length : 0;

  return (
    <ToolLayout
      toolId="lorem-ipsum"
      title="Lorem Ipsum Generator"
      description="Generate placeholder text by words, sentences, or paragraphs."
      category="text"
      onReset={() => {
        setUnit("paragraphs");
        setCount(3);
        setIncludeOpening(true);
        setOutput(generateLorem("paragraphs", 3, true));
      }}
      onLoadExample={() => {
        setUnit("sentences");
        setCount(5);
        setIncludeOpening(true);
        setOutput(generateLorem("sentences", 5, true));
      }}
    >
      <div className="space-y-4">
        <Pane title="Generation Settings">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Unit">
              <SelectInput
                value={unit}
                onChange={(v) => setUnit(v as LoremUnit)}
                options={[
                  { value: "paragraphs", label: "Paragraphs" },
                  { value: "sentences", label: "Sentences" },
                  { value: "words", label: "Words" },
                ]}
              />
            </Field>
            <Field label="Count">
              <NumberInput
                value={count}
                min={1}
                max={100}
                onChange={(e) => setCount(Number(e.target.value))}
              />
            </Field>
            <div className="flex items-end pb-1">
              <ToggleInput
                label="Include standard opening"
                hint='"Lorem ipsum dolor sit amet..."'
                checked={includeOpening}
                onChange={setIncludeOpening}
              />
            </div>
          </div>
          <div className="pt-2">
            <PrimaryButton onClick={generate}>
              <Sparkles className="w-3.5 h-3.5" />
              Generate
            </PrimaryButton>
          </div>
        </Pane>

        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Generated" value={`${wordCount} words`} accent="text-blue-600 dark:text-blue-400" />
          <StatCard
            label="Characters"
            value={output.length.toLocaleString()}
            accent="text-emerald-600 dark:text-emerald-400"
          />
        </div>

        <CodeOutput
          value={output}
          filename="lorem-ipsum.txt"
          label="Generated Text"
          emptyPlaceholder="Click Generate to create placeholder text."
        />
      </div>
    </ToolLayout>
  );
}