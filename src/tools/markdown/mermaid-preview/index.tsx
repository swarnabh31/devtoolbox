import React, { useState, useEffect, useRef } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, SelectInput, PrimaryButton, Field } from "../../../components/shared/kit";
import mermaid from "mermaid";
import { SAMPLE_MERMAID, formatMermaidError } from "./logic";
import { Play, Loader2 } from "lucide-react";

type MermaidTheme = "default" | "forest" | "dark" | "neutral";

export default function MermaidPreviewTool() {
  const [source, setSource] = useState(SAMPLE_MERMAID);
  const [theme, setTheme] = useState<MermaidTheme>("default");
  const [renderKey, setRenderKey] = useState(0);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const renderCounter = useRef(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    if (!source.trim()) {
      setSvg("");
      setLoading(false);
      return;
    }

    const run = async () => {
      try {
        mermaid.initialize({ startOnLoad: false, theme, securityLevel: "strict" });
        renderCounter.current += 1;
        const id = `devtoolbox-mermaid-${renderCounter.current}`;
        const { svg: rendered } = await mermaid.render(id, source);
        if (!cancelled) setSvg(rendered);
      } catch (e) {
        if (!cancelled) {
          setSvg("");
          setError(formatMermaidError(e));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [theme, renderKey]);

  const handleRender = () => setRenderKey((k) => k + 1);

  return (
    <ToolLayout
      toolId="mermaid-preview"
      title="Mermaid Diagram Previewer"
      description="Render flowcharts, sequence diagrams, and class diagrams live."
      category="markdown"
      onReset={() => {
        setSource("");
        setSvg("");
        setError("");
      }}
      onLoadExample={() => {
        setSource(SAMPLE_MERMAID);
        setSvg("");
        setError("");
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Mermaid Source
              </label>
              <span className="text-[11px] font-mono text-neutral-400">{source.length} chars</span>
            </div>
            <TextArea
              value={source}
              onChange={(e) => setSource(e.target.value)}
              rows={18}
              className="min-h-[400px]"
              placeholder="flowchart TD&#10;  A --> B"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Rendered Diagram
              </label>
              <div className="flex items-center gap-2">
                <div className="w-40">
                  <Field label="Theme">
                    <SelectInput
                      value={theme}
                      onChange={(v) => setTheme(v as MermaidTheme)}
                      options={[
                        { value: "default", label: "Default" },
                        { value: "forest", label: "Forest" },
                        { value: "dark", label: "Dark" },
                        { value: "neutral", label: "Neutral" },
                      ]}
                    />
                  </Field>
                </div>
                <PrimaryButton onClick={handleRender} disabled={loading || !source.trim()}>
                  <Play className="w-3.5 h-3.5" />
                  Render
                </PrimaryButton>
              </div>
            </div>

            <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl min-h-[400px] max-h-[560px] overflow-auto p-6 flex items-center justify-center">
              {loading ? (
                <div className="flex flex-col items-center gap-2 text-neutral-400">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                  <span className="text-xs">Rendering diagram…</span>
                </div>
              ) : error ? (
                <div className="text-center space-y-2">
                  <p className="text-[11px] font-mono text-red-500 break-all">{error}</p>
                  <p className="text-xs text-neutral-400">Fix the syntax above and hit Render again.</p>
                </div>
              ) : svg ? (
                <div
                  className="w-full [&_svg]:max-w-full [&_svg]:h-auto"
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
              ) : (
                <p className="text-xs text-neutral-400">Enter a diagram and click Render.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}