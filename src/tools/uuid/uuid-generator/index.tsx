import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CopyButton } from "../../../components/shared/CopyButton";
import { downloadFile } from "../../../utils/download";
import { generateUuids } from "./logic";
import { RefreshCw, Download } from "lucide-react";

export default function UuidGeneratorTool() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [uuids, setUuids] = useState<string[]>(() => generateUuids(5, false, true));

  const handleRegenerate = () => {
    setUuids(generateUuids(count, uppercase, hyphens));
  };

  const outputText = uuids.join("\n");

  return (
    <ToolLayout
      toolId="uuid-generator"
      title="UUID v4 Generator"
      description="Generate cryptographically random RFC 4122 compliant UUID v4 identifiers in bulk with custom formatting."
      category="uuid"
      onReset={() => {
        setCount(5);
        setUppercase(false);
        setHyphens(true);
        setUuids(generateUuids(5, false, true));
      }}
    >
      <div className="space-y-6">
        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl">
          <div>
            <label className="block text-xs font-semibold text-neutral-500 mb-1">
              Quantity (1 - 500)
            </label>
            <input
              type="number"
              min={1}
              max={500}
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value) || 1)}
              className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl text-sm font-mono"
            />
          </div>

          <div className="flex items-center gap-6 pt-6">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => setUppercase(e.target.checked)}
                className="rounded-md"
              />
              <span>Uppercase</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
              <input
                type="checkbox"
                checked={hyphens}
                onChange={(e) => setHyphens(e.target.checked)}
                className="rounded-md"
              />
              <span>Include Hyphens</span>
            </label>
          </div>

          <div className="flex items-end justify-end gap-2">
            <button
              onClick={handleRegenerate}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Generate New</span>
            </button>
            <button
              onClick={() => downloadFile(outputText, "uuids.txt")}
              className="inline-flex items-center gap-2 px-3 py-2 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-xl text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Output */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Generated UUIDs ({uuids.length})
            </label>
            <CopyButton value={outputText} label="Copy All UUIDs" />
          </div>

          <textarea
            readOnly
            value={outputText}
            rows={12}
            className="w-full p-4 bg-neutral-900 text-emerald-400 border border-neutral-800 rounded-2xl font-mono text-xs focus:outline-hidden"
          />
        </div>
      </div>
    </ToolLayout>
  );
}
