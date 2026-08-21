import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, PrimaryButton } from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { ChevronRight, ChevronDown } from "lucide-react";
import { parseJson, typeOf, typeColor, stringifyNode, previewNode } from "./logic";
import type { JsonType } from "./logic";

const SAMPLE = `{
  "store": {
    "name": "Bookstore",
    "open": true,
    "rating": 4.7,
    "tags": ["tech", "design"],
    "contact": null,
    "books": [
      { "title": "JSON Deep Dive", "price": 8.95 },
      { "title": "TypeScript Patterns", "price": 12.99 }
    ]
  }
}`;

const badgeColors: Record<JsonType, string> = {
  object: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
  array: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
  string: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  number: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
  boolean: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30",
  null: "bg-neutral-500/10 text-neutral-500 dark:text-neutral-400 border-neutral-500/30",
};

function TypeBadge({ type }: { type: JsonType }) {
  return (
    <span
      className={`px-1.5 py-0.5 rounded-md border text-[10px] font-semibold uppercase tracking-wide ${badgeColors[type]}`}
    >
      {type}
    </span>
  );
}

interface TreeNodeProps {
  name: string;
  value: unknown;
  path: string;
  depth: number;
  defaultCollapsed: boolean;
}

const TreeNode: React.FC<TreeNodeProps> = ({ name, value, path, depth, defaultCollapsed }) => {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const type = typeOf(value);
  const isContainer = type === "object" || type === "array";

  const children: [string, unknown][] =
    type === "object" && value !== null
      ? Object.entries(value as Record<string, unknown>)
      : type === "array"
        ? (value as unknown[]).map((item, i) => [`[${i}]`, item] as [string, unknown])
        : [];

  return (
    <div
      className={`group ${depth > 0 ? "ml-5 border-l border-neutral-200 dark:border-neutral-800 pl-3" : ""}`}
    >
      <div className="flex items-center gap-1.5 py-1 text-sm">
        {isContainer ? (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="shrink-0 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
            aria-label={collapsed ? "Expand node" : "Collapse node"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}

        <span className={`font-mono ${typeColor(type)}`}>{name}</span>
        <span className="text-neutral-400 dark:text-neutral-500">:</span>
        <TypeBadge type={type} />

        {isContainer && collapsed && (
          <span className="text-xs text-neutral-400 dark:text-neutral-500">{previewNode(value)}</span>
        )}
        {!isContainer && (
          <span className="font-mono text-xs text-neutral-700 dark:text-neutral-300 truncate max-w-[280px]">
            {previewNode(value)}
          </span>
        )}

        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-mono text-neutral-400 dark:text-neutral-600 ml-1">
          {path}
        </span>

        <span className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
          <CopyButton value={stringifyNode(value)} label="Copy value" />
        </span>
      </div>

      {isContainer && !collapsed && (
        <div>
          {children.map(([key, child]) => (
            <TreeNode
              key={key}
              name={key}
              value={child}
              path={`${path}${key.startsWith("[") ? key : `.${key}`}`}
              depth={depth + 1}
              defaultCollapsed={depth >= 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function JsonViewerTool() {
  const [input, setInput] = useState(SAMPLE);
  const [data, setData] = useState<unknown>(() => parseJson(SAMPLE).data);

  const handleRender = () => {
    const parsed = parseJson(input);
    if (parsed.success) setData(parsed.data);
  };

  const parseResult = parseJson(input);
  const nodeCount = countNodes(data);

  return (
    <ToolLayout
      toolId="json-viewer"
      title="JSON Viewer"
      description="Explore nested JSON structures with expandable nodes, color-coded type badges, hover paths, and per-node copy."
      category="json"
      onReset={() => {
        setInput("");
        setData(undefined);
      }}
      onLoadExample={() => {
        setInput(SAMPLE);
        setData(parseJson(SAMPLE).data);
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                JSON Input
              </label>
              <span className="text-[11px] font-mono text-neutral-400">{nodeCount} nodes</span>
            </div>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={18}
              placeholder="Paste JSON to explore..."
            />
            <PrimaryButton onClick={handleRender}>Render Tree</PrimaryButton>
            {!parseResult.success && (
              <p className="text-[11px] font-mono text-red-500">{parseResult.error}</p>
            )}
          </div>

          <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 overflow-x-auto max-h-[560px] overflow-y-auto">
            {data !== undefined && data !== null && typeof data === "object" ? (
              <TreeNode name="$" value={data} path="$" depth={0} defaultCollapsed={false} />
            ) : (
              <p className="text-xs text-neutral-400">
                Render valid JSON to explore the structure.
              </p>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}

function countNodes(value: unknown): number {
  if (Array.isArray(value)) {
    let total = 1;
    for (const item of value) total += countNodes(item);
    return total;
  }
  if (value !== null && typeof value === "object") {
    let total = 1;
    for (const item of Object.values(value as Record<string, unknown>)) total += countNodes(item);
    return total;
  }
  return 1;
}