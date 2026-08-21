import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, TextInput, PrimaryButton, StatCard, CodeOutput } from "../../../components/shared/kit";
import { evaluateJsonPath } from "./logic";
import type { JsonPathResult } from "./logic";

const SAMPLE_JSON = `{
  "store": {
    "name": "Bookstore",
    "books": [
      { "title": "Sayings of the Century", "price": 8.95 },
      { "title": "Sword of Honour", "price": 12.99 },
      { "title": "Moby Dick", "price": 8.99, "category": "fiction" }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}`;

const QUERIES = [
  "$.store.books[*].title",
  "$..price",
  "$.store.books[1].title",
  "$.store.books[?(@.price < 10)].title",
  "$['store']['name']",
];

function matchToString(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

export default function JsonPathTool() {
  const [jsonText, setJsonText] = useState(SAMPLE_JSON);
  const [query, setQuery] = useState("$.store.books[*].title");
  const [result, setResult] = useState<JsonPathResult | null>(null);

  const handleEvaluate = () => setResult(evaluateJsonPath(jsonText, query));

  const output = result?.success
    ? result.matches.map((match, i) => `[${i}] ${matchToString(match)}`).join("\n\n")
    : "";

  return (
    <ToolLayout
      toolId="json-path"
      title="JSONPath Evaluator"
      description="Evaluate JSONPath queries against JSON documents — supports $, .field, ['field'], [*], [n], ..recursive, and [?(condition)] filters."
      category="json"
      onReset={() => {
        setJsonText("");
        setQuery("");
        setResult(null);
      }}
      onLoadExample={() => {
        setJsonText(SAMPLE_JSON);
        setQuery("$.store.books[*].title");
        setResult(null);
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              JSON Document
            </label>
            <TextArea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={16}
              placeholder="Paste a JSON document..."
            />
          </div>

          <div className="space-y-3">
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                JSONPath Query
              </label>
              <TextInput
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="$.store.books[*].title"
              />
              <div className="flex flex-wrap gap-1.5">
                {QUERIES.map((q) => (
                  <button
                    key={q}
                    onClick={() => setQuery(q)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-mono border transition-colors ${
                      query === q
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <PrimaryButton onClick={handleEvaluate}>Evaluate</PrimaryButton>
              {result && !result.success && (
                <p className="text-[11px] font-mono text-red-500">{result.error}</p>
              )}
            </div>

            <StatCard
              label="Matches"
              value={result?.success ? result.matches.length : "—"}
              accent={
                result?.success && result.matches.length > 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-neutral-500"
              }
            />
          </div>
        </div>

        <CodeOutput
          value={output}
          filename="jsonpath-results.txt"
          label="Evaluation Results"
          emptyPlaceholder={
            result?.error
              ? "Evaluation failed — fix the query above."
              : result && result.matches.length === 0
                ? "Query matched 0 nodes."
                : "Press Evaluate to run the query."
          }
        />
      </div>
    </ToolLayout>
  );
}