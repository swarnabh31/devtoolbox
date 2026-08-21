import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, TextInput, ToggleInput, PrimaryButton, CodeOutput, Field, Pane } from "../../../components/shared/kit";
import { downloadFile } from "../../../utils/download";
import { buildChecklist, DEFAULT_ITEMS } from "./logic";
import { ListChecks, Download } from "lucide-react";

export default function ChecklistGeneratorTool() {
  const [title, setTitle] = useState("Release Checklist");
  const [items, setItems] = useState(DEFAULT_ITEMS);
  const [startChecked, setStartChecked] = useState(false);
  const [useCheckboxes, setUseCheckboxes] = useState(true);
  const [output, setOutput] = useState(() => buildChecklist("Release Checklist", DEFAULT_ITEMS, { startChecked: false, useCheckboxes: true }));

  const handleGenerate = () => {
    setOutput(buildChecklist(title, items, { startChecked, useCheckboxes }));
  };

  return (
    <ToolLayout
      toolId="checklist-generator"
      title="Markdown Checklist Generator"
      description="Create interactive or printable Markdown task checklists."
      category="markdown"
      onReset={() => {
        setTitle("");
        setItems("");
        setStartChecked(false);
        setUseCheckboxes(true);
        setOutput("");
      }}
      onLoadExample={() => {
        setTitle("Release Checklist");
        setItems(DEFAULT_ITEMS);
        setStartChecked(false);
        setUseCheckboxes(true);
        setOutput(buildChecklist("Release Checklist", DEFAULT_ITEMS, { startChecked: false, useCheckboxes: true }));
      }}
    >
      <div className="space-y-4">
        <Pane title="Options">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ToggleInput label="Start all items checked" checked={startChecked} onChange={setStartChecked} hint="Renders [x] instead of [ ]" />
            <ToggleInput label="Use checkbox [ ] formatting" checked={useCheckboxes} onChange={setUseCheckboxes} hint="Off renders plain - bullets" />
          </div>
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-4">
            <Field label="Checklist Title">
              <TextInput
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Release Checklist"
              />
            </Field>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Items (one per line)
              </label>
              <TextArea
                value={items}
                onChange={(e) => setItems(e.target.value)}
                rows={12}
                placeholder={"Task one\ntask two\n..."}
              />
            </div>
            <PrimaryButton onClick={handleGenerate} disabled={!items.trim()}>
              <ListChecks className="w-3.5 h-3.5" />
              Generate Checklist
            </PrimaryButton>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Generated Checklist
              </label>
              <button
                type="button"
                onClick={() => downloadFile(output, "checklist.md")}
                disabled={!output}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 transition-colors disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 min-h-[320px] overflow-auto text-sm text-neutral-900 dark:text-white whitespace-pre-wrap font-mono">
              {output || <span className="text-neutral-400">Your checklist will render here.</span>}
            </div>
          </div>
        </div>

        <CodeOutput
          value={output}
          filename="checklist.md"
          label="Markdown Output"
          emptyPlaceholder="Add items and generate to see the Markdown."
        />
      </div>
    </ToolLayout>
  );
}