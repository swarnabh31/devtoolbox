import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CopyButton } from "../../../components/shared/CopyButton";
import { downloadFile } from "../../../utils/download";
import { formatJson, minifyJson } from "./logic";
import { Download, Minimize2, CheckCircle2, AlertCircle } from "lucide-react";

export default function JsonFormatterTool() {
  const [input, setInput] = useState(`{
  "name": "DevToolbox",
  "version": "1.0.0",
  "features": ["100+ offline tools", "Zero server calls", "Full PWA"],
  "meta": {
    "license": "MIT",
    "private": false
  }
}`);
  const [indent, setIndent] = useState(2);

  const formatted = formatJson(input, indent);

  const handleMinify = () => {
    const minified = minifyJson(input);
    if (minified.success) {
      setInput(minified.output);
    }
  };

  return (
    <ToolLayout
      toolId="json-formatter"
      title="JSON Formatter & Beautifier"
      description="Validate, indent, format, and minify raw JSON payloads instantly with syntax verification."
      category="json"
      onReset={() => setInput("")}
      onLoadExample={() =>
        setInput(`{
  "app": "DevToolbox",
  "version": "1.0.0",
  "status": "production-ready",
  "tools_count": 102
}`)
      }
    >
      <div className="space-y-4">
        {/* Controls row */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-xs font-medium">
          <div className="flex items-center gap-3">
            <span className="text-neutral-500">Indent Spaces:</span>
            {[2, 4, 8].map((spaces) => (
              <button
                key={spaces}
                onClick={() => setIndent(spaces)}
                className={`px-2.5 py-1 rounded-lg border transition-colors ${
                  indent === spaces
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300"
                }`}
              >
                {spaces} spaces
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleMinify}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Minify</span>
            </button>
            <button
              onClick={() => downloadFile(formatted.output || input, "formatted.json", "application/json")}
              disabled={!formatted.success}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download JSON</span>
            </button>
          </div>
        </div>

        {/* Input & Output dual pane */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left: Input Editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Input JSON
              </label>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste unformatted JSON here..."
              rows={18}
              className="w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-neutral-100 resize-y"
            />
          </div>

          {/* Right: Output */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  Formatted Result
                </label>
                {formatted.success ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-500">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Valid JSON
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Invalid
                  </span>
                )}
              </div>
              <CopyButton value={formatted.output} />
            </div>

            {formatted.success ? (
              <pre className="w-full p-4 bg-neutral-900 text-emerald-400 border border-neutral-800 rounded-2xl font-mono text-xs overflow-x-auto min-h-[380px] max-h-[500px]">
                {formatted.output}
              </pre>
            ) : (
              <div className="w-full p-6 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-600 dark:text-red-400 text-xs font-mono min-h-[380px]">
                <p className="font-bold mb-2">Syntax Error:</p>
                <p>{formatted.error}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
