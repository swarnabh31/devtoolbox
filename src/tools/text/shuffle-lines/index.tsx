import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextArea,
  CodeOutput,
  CheckInput,
  NumberInput,
  Pane,
  Field,
  PrimaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { Shuffle } from "lucide-react";
import { shuffleLines } from "./logic";

const SAMPLE = ["alpha", "bravo", "charlie", "delta", "echo", "foxtrot", "golf", "hotel"].join("\n");

export default function ShuffleLinesTool() {
  const [input, setInput] = useState(SAMPLE);
  const [keepFirst, setKeepFirst] = useState(true);
  const [keepCount, setKeepCount] = useState(2);
  const [output, setOutput] = useState(() => shuffleLines(SAMPLE, 2));

  const shuffle = () => setOutput(shuffleLines(input, keepFirst ? keepCount : 0));

  const inputCount = input ? input.split(/\r?\n/).length : 0;

  return (
    <ToolLayout
      toolId="shuffle-lines"
      title="Shuffle Lines"
      description="Randomize the line order using unbiased Fisher-Yates algorithm."
      category="text"
      onReset={() => {
        setInput("");
        setKeepFirst(true);
        setKeepCount(2);
        setOutput("");
      }}
      onLoadExample={() => {
        setInput(SAMPLE);
        setKeepFirst(true);
        setKeepCount(2);
        setOutput(shuffleLines(SAMPLE, 2));
      }}
    >
      <div className="space-y-4">
        <Pane title="Options">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CheckInput
              label="Keep first N lines fixed"
              hint="Leave the top lines in their original position"
              checked={keepFirst}
              onChange={setKeepFirst}
            />
            <Field label="Fixed Lines (N)">
              <NumberInput
                value={keepCount}
                min={0}
                max={50}
                disabled={!keepFirst}
                onChange={(e) => setKeepCount(Number(e.target.value))}
              />
            </Field>
          </div>
          <div className="pt-4">
            <PrimaryButton onClick={shuffle}>
              <Shuffle className="w-3.5 h-3.5" />
              Shuffle Lines
            </PrimaryButton>
          </div>
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Input Lines
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={10}
              placeholder="Paste lines to shuffle..."
            />
          </div>
          <CodeOutput
            value={output}
            filename="shuffled.txt"
            label="Shuffled Output"
            emptyPlaceholder="Paste lines above and click Shuffle."
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Input Lines" value={inputCount} />
          <StatCard
            label="Shuffled"
            value={output ? output.split("\n").length : 0}
            accent="text-blue-600 dark:text-blue-400"
          />
        </div>
      </div>
    </ToolLayout>
  );
}