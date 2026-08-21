import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CopyButton } from "../../../components/shared/CopyButton";
import * as logic from "./logic";

export default function CaseConverterTool() {
  const [input, setInput] = useState("Developer Productivity Suite");

  const cases = [
    { name: "UPPERCASE", value: logic.toUppercase(input) },
    { name: "lowercase", value: logic.toLowercase(input) },
    { name: "Title Case", value: logic.toTitleCase(input) },
    { name: "camelCase", value: logic.toCamelCase(input) },
    { name: "PascalCase", value: logic.toPascalCase(input) },
    { name: "kebab-case", value: logic.toKebabCase(input) },
    { name: "snake_case", value: logic.toSnakeCase(input) },
    { name: "CONSTANT_CASE", value: logic.toConstantCase(input) },
  ];

  return (
    <ToolLayout
      toolId="case-converter"
      title="Case Converter"
      description="Convert text into camelCase, UPPERCASE, lowercase, Title Case, kebab-case, snake_case, and CONSTANT_CASE."
      category="text"
      onReset={() => setInput("")}
      onLoadExample={() => setInput("hello world developer toolbox")}
    >
      <div className="space-y-6">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-2">
            Input Text
          </label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or paste text..."
            className="w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-sm font-sans focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cases.map((c) => (
            <div
              key={c.name}
              className="p-4 bg-neutral-100 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                  {c.name}
                </span>
                <CopyButton value={c.value} />
              </div>
              <p className="font-mono text-sm text-neutral-900 dark:text-white break-all">
                {c.value || <span className="text-neutral-400 italic">Empty</span>}
              </p>
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}
