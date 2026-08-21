import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, CodeOutput, RadioGroup, Pane, StatCard } from "../../../components/shared/kit";
import { minifyCss, prettyCss, SAMPLE_CSS } from "./logic";
import { CheckCircle2, AlertCircle } from "lucide-react";

type Mode = "minify" | "pretty";

export default function CssMinifierTool() {
  const [input, setInput] = useState(SAMPLE_CSS);
  const [mode, setMode] = useState<Mode>("minify");

  const result = mode === "minify" ? minifyCss(input) : prettyCss(input);
  const savedPercent =
    result.inputBytes > 0 ? Math.round(((result.inputBytes - result.outputBytes) / result.inputBytes) * 100) : 0;

  return (
    <ToolLayout
      toolId="css-minifier"
      title="CSS Minifier & Formatter"
      description="Compress CSS files or format dirty CSS stylesheet code."
      category="css"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE_CSS)}
    >
      <div className="space-y-4">
        <Pane title="Mode">
          <RadioGroup
            name="css-mode"
            value={mode}
            onChange={(v) => setMode(v as Mode)}
            options={[
              { value: "minify", label: "Minify (strip comments & whitespace)" },
              { value: "pretty", label: "Pretty (2-space indent)" },
            ]}
          />
        </Pane>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Input Size" value={`${result.inputBytes} B`} accent="text-neutral-700 dark:text-neutral-300" />
          <StatCard label="Output Size" value={`${result.outputBytes} B`} accent="text-blue-600 dark:text-blue-400" />
          <StatCard
            label={mode === "minify" ? "Saved" : "Expanded"}
            value={`${savedPercent}%`}
            accent={savedPercent >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}
          />
          <StatCard
            label="Status"
            value={result.success ? <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-500" /> : <AlertCircle className="w-6 h-6 mx-auto text-red-500" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              CSS Input
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={18}
              placeholder="Paste CSS here..."
            />
            {result.error && <p className="text-[11px] font-mono text-red-500">{result.error}</p>}
          </div>

          <CodeOutput
            value={result.success ? result.output : ""}
            filename={mode === "minify" ? "minified.css" : "formatted.css"}
            label={mode === "minify" ? "Minified CSS" : "Formatted CSS"}
            emptyPlaceholder={result.error ? `Error: ${result.error}` : "Enter CSS to transform it."}
          />
        </div>
      </div>
    </ToolLayout>
  );
}