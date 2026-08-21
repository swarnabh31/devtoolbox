import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextArea,
  NumberInput,
  SelectInput,
  ToggleInput,
  PrimaryButton,
  CodeOutput,
  Field,
} from "../../../components/shared/kit";
import type { Alignment } from "./logic";
import { resizeCells, buildMarkdownTable, DEFAULT_CELLS } from "./logic";
import { Table2 } from "lucide-react";

export default function MarkdownTableGeneratorTool() {
  const [rows, setRows] = useState(DEFAULT_CELLS.length);
  const [cols, setCols] = useState(DEFAULT_CELLS[0].length);
  const [includeHeader, setIncludeHeader] = useState(true);
  const [align, setAlign] = useState<Alignment>("left");
  const [cells, setCells] = useState<string[][]>(() => DEFAULT_CELLS.map((r) => [...r]));
  const [output, setOutput] = useState(() => buildMarkdownTable(DEFAULT_CELLS, "left", true));

  const handleRows = (r: number) => {
    const clamped = Math.max(1, Math.min(20, r));
    setRows(clamped);
    setCells(resizeCells(cells, clamped, cols));
  };

  const handleCols = (c: number) => {
    const clamped = Math.max(1, Math.min(12, c));
    setCols(clamped);
    setCells(resizeCells(cells, rows, clamped));
  };

  const updateCell = (r: number, c: number, value: string) => {
    setCells((prev) => prev.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row)));
  };

  const handleGenerate = () => {
    setOutput(buildMarkdownTable(cells, align, includeHeader));
  };

  return (
    <ToolLayout
      toolId="markdown-table-generator"
      title="Markdown Table Generator"
      description="Interactive visual table builder that outputs clean Markdown grids."
      category="markdown"
      onReset={() => {
        setRows(DEFAULT_CELLS.length);
        setCols(DEFAULT_CELLS[0].length);
        setIncludeHeader(true);
        setAlign("left");
        setCells(DEFAULT_CELLS.map((r) => [...r]));
        setOutput(buildMarkdownTable(DEFAULT_CELLS, "left", true));
      }}
      onLoadExample={() => {
        setRows(DEFAULT_CELLS.length);
        setCols(DEFAULT_CELLS[0].length);
        setCells(DEFAULT_CELLS.map((r) => [...r]));
        setOutput(buildMarkdownTable(DEFAULT_CELLS, align, includeHeader));
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl">
          <Field label="Rows">
            <NumberInput min={1} max={20} value={rows} onChange={(e) => handleRows(Number(e.target.value) || 1)} />
          </Field>
          <Field label="Columns">
            <NumberInput min={1} max={12} value={cols} onChange={(e) => handleCols(Number(e.target.value) || 1)} />
          </Field>
          <Field label="Alignment">
            <SelectInput
              value={align}
              onChange={(v) => setAlign(v as Alignment)}
              options={[
                { value: "left", label: "Left" },
                { value: "center", label: "Center" },
                { value: "right", label: "Right" },
              ]}
            />
          </Field>
          <div className="pt-6">
            <ToggleInput label="First row is header" checked={includeHeader} onChange={setIncludeHeader} />
          </div>
        </div>

        <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Cell Grid
            </h3>
            <PrimaryButton onClick={handleGenerate}>
              <Table2 className="w-3.5 h-3.5" />
              Generate Table
            </PrimaryButton>
          </div>
          <div className="overflow-x-auto">
            <table className="border-collapse w-full">
              <tbody>
                {cells.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) => (
                      <td key={c} className="p-0.5">
                        <TextArea
                          value={cell}
                          onChange={(e) => updateCell(r, c, e.target.value)}
                          rows={1}
                          className="rounded-lg px-2 py-1.5 min-h-[34px] resize-none"
                          aria-label={`Row ${r + 1} column ${c + 1}`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <CodeOutput
          value={output}
          filename="table.md"
          label="Generated Markdown Table"
          emptyPlaceholder="Build your grid above and click Generate."
        />
      </div>
    </ToolLayout>
  );
}