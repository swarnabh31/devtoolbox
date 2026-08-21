import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextArea,
  TextInput,
  ToggleInput,
  Pane,
  Field,
  PrimaryButton,
  CodeOutput,
  StatCard,
} from "../../../components/shared/kit";
import { Wand2 } from "lucide-react";
import { findReplace } from "./logic";
import type { FindReplaceOptions } from "./logic";

const SAMPLE = `Hello world
The world is wide
world peace matters
World domination`;

export default function FindReplaceTool() {
  const [input, setInput] = useState(SAMPLE);
  const [find, setFind] = useState("world");
  const [replace, setReplace] = useState("earth");
  const [opts, setOpts] = useState<FindReplaceOptions>({
    useRegex: false,
    caseSensitive: false,
  });
  const [result, setResult] = useState(() =>
    findReplace(SAMPLE, "world", "earth", { useRegex: false, caseSensitive: false })
  );

  const run = () => setResult(findReplace(input, find, replace, opts));

  return (
    <ToolLayout
      toolId="find-replace"
      title="Find & Replace"
      description="Perform search and replace across multi-line text with Regex support."
      category="text"
      onReset={() => {
        setInput("");
        setFind("");
        setReplace("");
        setResult({ output: "", matchCount: 0 });
      }}
      onLoadExample={() => {
        setInput(SAMPLE);
        setFind("world");
        setReplace("earth");
        setOpts({ useRegex: false, caseSensitive: false });
        setResult(findReplace(SAMPLE, "world", "earth", { useRegex: false, caseSensitive: false }));
      }}
    >
      <div className="space-y-4">
        <Pane title="Search Terms">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Find">
              <TextInput
                value={find}
                onChange={(e) => setFind(e.target.value)}
                placeholder="Text or regex pattern"
              />
            </Field>
            <Field label="Replace with">
              <TextInput
                value={replace}
                onChange={(e) => setReplace(e.target.value)}
                placeholder="Replacement text"
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <ToggleInput
              label="Use regex"
              hint="Treat the find pattern as a regular expression"
              checked={opts.useRegex}
              onChange={(v) => setOpts((o) => ({ ...o, useRegex: v }))}
            />
            <ToggleInput
              label="Case sensitive"
              checked={opts.caseSensitive}
              onChange={(v) => setOpts((o) => ({ ...o, caseSensitive: v }))}
            />
          </div>
          <div className="pt-4">
            <PrimaryButton onClick={run}>
              <Wand2 className="w-3.5 h-3.5" />
              Replace All
            </PrimaryButton>
          </div>
        </Pane>

        {result.error && (
          <p className="text-[11px] font-mono text-red-500">{result.error}</p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Matches"
            value={result.matchCount}
            accent="text-blue-600 dark:text-blue-400"
          />
          <StatCard
            label="Output Chars"
            value={result.output.length.toLocaleString()}
            accent="text-emerald-600 dark:text-emerald-400"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Input Text
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={10}
              placeholder="Paste text to search and replace..."
            />
          </div>
          <CodeOutput
            value={result.output}
            filename="find-replace.txt"
            label="Result"
            emptyPlaceholder="Click Replace All to see the result."
          />
        </div>
      </div>
    </ToolLayout>
  );
}