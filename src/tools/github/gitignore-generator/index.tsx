import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CheckInput, Pane, CodeOutput, StatCard } from "../../../components/shared/kit";
import { buildGitignore, countLines, GITIGNORE_OPTIONS } from "./logic";

const DEFAULT_SELECTED = ["node", "react-vite", "vscode", "dotenv", "macos", "windows"];

export default function GitignoreGeneratorTool() {
  const [selected, setSelected] = useState<string[]>(DEFAULT_SELECTED);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const gitignore = buildGitignore(selected);
  const lineCount = countLines(gitignore);

  return (
    <ToolLayout
      toolId="gitignore-generator"
      title=".gitignore Generator"
      description="Select frameworks and platforms to generate clean .gitignore templates."
      category="github"
      onReset={() => setSelected([])}
      onLoadExample={() => setSelected(DEFAULT_SELECTED)}
    >
      <div className="space-y-4">
        <Pane title="Select Platforms">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {GITIGNORE_OPTIONS.map((opt) => (
              <CheckInput
                key={opt.id}
                label={opt.label}
                checked={selected.includes(opt.id)}
                onChange={() => toggle(opt.id)}
              />
            ))}
          </div>
          {selected.length === 0 && (
            <p className="text-[11px] font-mono text-amber-500">
              Select at least one platform to generate a .gitignore.
            </p>
          )}
        </Pane>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <StatCard label="Platforms Selected" value={selected.length} />
          <StatCard label="Lines" value={lineCount} accent="text-purple-600 dark:text-purple-400" />
          <StatCard
            label="Size"
            value={`${(gitignore.length / 1024).toFixed(1)} KB`}
            accent="text-emerald-600 dark:text-emerald-400"
          />
        </div>

        <CodeOutput
          value={gitignore}
          filename=".gitignore"
          label="Generated .gitignore"
          emptyPlaceholder="Select platforms above to generate a .gitignore."
        />
      </div>
    </ToolLayout>
  );
}