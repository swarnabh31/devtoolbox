import React, { useMemo, useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, TextInput, Pane, CodeOutput, PrimaryButton } from "../../../components/shared/kit";
import { Braces } from "lucide-react";
import {
  detectVariables,
  injectVariables,
  SAMPLE_TEMPLATE,
  SAMPLE_VALUES,
  type InjectResult,
} from "./logic";

export default function PromptVariableInjectorTool() {
  const [template, setTemplate] = useState(SAMPLE_TEMPLATE);
  const [values, setValues] = useState<Record<string, string>>(SAMPLE_VALUES);
  const [result, setResult] = useState<InjectResult | null>(null);

  const variables = useMemo(() => detectVariables(template), [template]);

  const inject = () => setResult(injectVariables(template, values));

  return (
    <ToolLayout
      toolId="prompt-variable-injector"
      title="Prompt Variable Injector"
      description="Define template strings with {{placeholders}} and test dynamic input variable substitution."
      category="ai"
      onReset={() => {
        setTemplate("");
        setValues({});
        setResult(null);
      }}
      onLoadExample={() => {
        setTemplate(SAMPLE_TEMPLATE);
        setValues(SAMPLE_VALUES);
        setResult(null);
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Pane title="Template with {{placeholders}}">
            <TextArea
              rows={12}
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              placeholder="Write a {{tone}} reply to {{audience}} about {{topic}}..."
            />
            <p className="text-[11px] font-mono text-neutral-400 dark:text-neutral-500 mt-2">
              {variables.length === 0
                ? "No {{variables}} detected yet."
                : `Detected variables: ${variables.join(", ")}`}
            </p>
          </Pane>

          <Pane title="Variable Values">
            {variables.length === 0 ? (
              <p className="text-[11px] font-mono text-amber-500">
                Add placeholders like {"{{topic}}"} to the template to enable injection.
              </p>
            ) : (
              <div className="space-y-3">
                {variables.map((v) => (
                  <div key={v}>
                    <label className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-1">
                      {"{{"}{v}{"}}"}
                    </label>
                    <TextInput
                      value={values[v] ?? ""}
                      onChange={(e) => setValues((prev) => ({ ...prev, [v]: e.target.value }))}
                      placeholder={`Value for ${v}`}
                    />
                  </div>
                ))}
              </div>
            )}
            <div className="pt-3">
              <PrimaryButton onClick={inject}>
                <Braces className="w-3.5 h-3.5" />
                Inject Variables
              </PrimaryButton>
            </div>
          </Pane>
        </div>

        {result && (
          <>
            {result.missing.length > 0 && (
              <p className="text-[11px] font-mono text-red-500">
                Missing values for: {result.missing.join(", ")} — these were replaced with an empty string.
              </p>
            )}
            {result.leftovers.length > 0 && (
              <p className="text-[11px] font-mono text-amber-500">
                Leftover placeholders after injection: {result.leftovers.join(", ")}
              </p>
            )}
            <CodeOutput
              value={result.output}
              filename="injected-prompt.txt"
              label="Final Prompt"
            />
          </>
        )}
      </div>
    </ToolLayout>
  );
}