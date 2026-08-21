import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CopyButton } from "../../../components/shared/CopyButton";
import {
  TextArea,
  NumberInput,
  SelectInput,
  Pane,
  StatCard,
  PrimaryButton,
} from "../../../components/shared/kit";
import { Scissors } from "lucide-react";
import {
  chunkDocument,
  computeStats,
  formatChunksNumbered,
  splitOverlap,
  SAMPLE_DOCUMENT,
  DEFAULT_OPTIONS,
  type Chunk,
  type ChunkOptions,
} from "./logic";

const STRATEGY_OPTIONS = [
  { value: "character", label: "Character" },
  { value: "word", label: "Word" },
  { value: "sentence", label: "Sentence" },
];

export default function RagChunkViewerTool() {
  const [text, setText] = useState(SAMPLE_DOCUMENT);
  const [opts, setOpts] = useState<ChunkOptions>(DEFAULT_OPTIONS);
  const [chunks, setChunks] = useState<Chunk[]>(() => chunkDocument(SAMPLE_DOCUMENT, DEFAULT_OPTIONS));

  const stats = computeStats(chunks);
  const overlapNote =
    opts.overlap >= opts.size && opts.size > 0
      ? "Overlap is >= chunk size — clamped to size-1 to guarantee progress."
      : `Overlap region (last ${opts.overlap} ${opts.strategy === "character" ? "chars" : "words"}) is dimmed.`;

  const chunk = () => setChunks(chunkDocument(text, opts));

  return (
    <ToolLayout
      toolId="rag-chunk-viewer"
      title="RAG Chunk Viewer"
      description="Test document chunking strategies (chunk size, overlap) for vector databases & RAG."
      category="ai"
      onReset={() => {
        setText("");
        setChunks([]);
      }}
      onLoadExample={() => {
        setText(SAMPLE_DOCUMENT);
        setOpts(DEFAULT_OPTIONS);
        setChunks(chunkDocument(SAMPLE_DOCUMENT, DEFAULT_OPTIONS));
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Pane title="Document">
            <TextArea
              rows={14}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste a long document to chunk..."
            />
          </Pane>

          <div className="space-y-4">
            <Pane title="Chunking Settings">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                    Chunk Size
                  </label>
                  <NumberInput
                    min={1}
                    max={2000}
                    value={opts.size}
                    onChange={(e) => setOpts((o) => ({ ...o, size: Number(e.target.value) }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                    Overlap
                  </label>
                  <NumberInput
                    min={0}
                    max={2000}
                    value={opts.overlap}
                    onChange={(e) => setOpts((o) => ({ ...o, overlap: Number(e.target.value) }))}
                  />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                    Strategy
                  </label>
                  <SelectInput
                    value={opts.strategy}
                    onChange={(v) => setOpts((o) => ({ ...o, strategy: v as ChunkOptions["strategy"] }))}
                    options={STRATEGY_OPTIONS}
                  />
                </div>
              </div>
              {opts.overlap >= opts.size && opts.size > 0 && (
                <p className="text-[11px] font-mono text-amber-500">{overlapNote}</p>
              )}
              <div className="pt-3">
                <PrimaryButton onClick={chunk}>
                  <Scissors className="w-3.5 h-3.5" />
                  Chunk Document
                </PrimaryButton>
              </div>
            </Pane>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatCard label="Chunks" value={stats.count} />
              <StatCard label="Avg Length" value={`${stats.avgLength} chars`} accent="text-purple-600 dark:text-purple-400" />
              <StatCard label="Total Words" value={stats.totalWords.toLocaleString()} accent="text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </div>

        {chunks.length > 0 && (
          <Pane
            title={`Chunk Results (${chunks.length})`}
            actions={
              <CopyButton value={formatChunksNumbered(chunks)} label="Copy All Chunks" />
            }
          >
            <div className="space-y-3">
              {chunks.map((c) => {
                const split = splitOverlap(c.content, opts.overlap, opts.strategy);
                return (
                  <div key={c.index} className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl p-3">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-neutral-400 dark:text-neutral-500 mb-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                        #{c.index}
                      </span>
                      <span>chars {c.start}–{c.end}</span>
                      <span>{c.words} words</span>
                    </div>
                    <p className="text-sm font-mono text-neutral-900 dark:text-white whitespace-pre-wrap">
                      {split.head}
                      {split.dim && (
                        <span className="text-neutral-300 dark:text-neutral-600">{split.dim}</span>
                      )}
                    </p>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-2">{overlapNote}</p>
          </Pane>
        )}
      </div>
    </ToolLayout>
  );
}