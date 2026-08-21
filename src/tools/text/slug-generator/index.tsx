import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextInput, SelectInput, ToggleInput, Pane, Field, StatCard } from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { slugify } from "./logic";
import type { SlugOptions, SlugSeparator } from "./logic";

const SAMPLE = "10 Amazing Coffee Shops You'll Love!";

export default function SlugGeneratorTool() {
  const [input, setInput] = useState("10 Amazing Coffee Shops You'll Love!");
  const [opts, setOpts] = useState<SlugOptions>({
    separator: "hyphen",
    lowercase: true,
    transliterate: true,
    keepNumbers: true,
  });

  const slug = slugify(input, opts);

  return (
    <ToolLayout
      toolId="slug-generator"
      title="Slug Generator"
      description="Convert headlines or titles into clean, SEO-friendly URL slugs."
      category="text"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <Pane title="Title / Text">
          <TextInput
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a headline or title..."
          />
          {!input.trim() && (
            <p className="text-[11px] font-mono text-red-500">Enter some text to generate a slug.</p>
          )}
        </Pane>

        <Pane title="Options">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Separator">
              <SelectInput
                value={opts.separator}
                onChange={(v) => setOpts((o) => ({ ...o, separator: v as SlugSeparator }))}
                options={[
                  { value: "hyphen", label: "Hyphen (-)" },
                  { value: "underscore", label: "Underscore (_)" },
                  { value: "none", label: "None (concat)" },
                ]}
              />
            </Field>
            <div className="grid grid-cols-1 gap-3 pt-2">
              <ToggleInput
                label="Lowercase"
                checked={opts.lowercase}
                onChange={(v) => setOpts((o) => ({ ...o, lowercase: v }))}
              />
              <ToggleInput
                label="Transliterate accents"
                hint="Café -> cafe"
                checked={opts.transliterate}
                onChange={(v) => setOpts((o) => ({ ...o, transliterate: v }))}
              />
              <ToggleInput
                label="Keep numbers"
                checked={opts.keepNumbers}
                onChange={(v) => setOpts((o) => ({ ...o, keepNumbers: v }))}
              />
            </div>
          </div>
        </Pane>

        <Pane
          title="Generated Slug"
          actions={<CopyButton value={slug} />}
        >
          <div className="flex items-center gap-3">
            <p className="font-mono text-lg break-all text-neutral-900 dark:text-white">
              {slug || <span className="text-neutral-400 italic">No slug yet</span>}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Slug Length" value={slug.length} accent="text-blue-600 dark:text-blue-400" />
            <StatCard
              label="Preview URL"
              value={
                <span className="text-sm">/blog/{slug || "your-slug"}</span>
              }
              accent="text-emerald-600 dark:text-emerald-400"
            />
          </div>
        </Pane>
      </div>
    </ToolLayout>
  );
}