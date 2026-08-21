import React, { useMemo, useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextInput,
  SelectInput,
  Pane,
  CodeOutput,
} from "../../../components/shared/kit";
import {
  BADGE_COLORS,
  BADGE_STYLES,
  buildShieldUrl,
  buildMarkdown,
  type BadgeOptions,
} from "./logic";

export default function MarkdownBadgeGeneratorTool() {
  const [opts, setOpts] = useState<BadgeOptions>({
    label: "build",
    message: "passing",
    color: "brightgreen",
    customColor: "",
    style: "flat",
    icon: "",
  });

  const url = useMemo(() => buildShieldUrl(opts), [opts]);
  const markdown = useMemo(() => buildMarkdown(opts), [opts]);

  const set = <K extends keyof BadgeOptions>(key: K, value: BadgeOptions[K]) =>
    setOpts((o) => ({ ...o, [key]: value }));

  return (
    <ToolLayout
      toolId="markdown-badge-generator"
      title="Markdown Badge Generator"
      description="Build social, build-status, and tech stack shields.io markdown badges."
      category="github"
      onReset={() =>
        setOpts({ label: "", message: "", color: "blue", customColor: "", style: "flat", icon: "" })
      }
      onLoadExample={() =>
        setOpts({
          label: "Framework",
          message: "React 19",
          color: "blueviolet",
          customColor: "",
          style: "for-the-badge",
          icon: "react",
        })
      }
    >
      <div className="space-y-4">
        <Pane title="Badge Fields">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TextInput
              value={opts.label}
              onChange={(e) => set("label", e.target.value)}
              placeholder="Label (left side)"
            />
            <TextInput
              value={opts.message}
              onChange={(e) => set("message", e.target.value)}
              placeholder="Message (right side)"
            />
            <SelectInput
              value={opts.color}
              onChange={(v) => set("color", v)}
              options={BADGE_COLORS}
            />
            <TextInput
              value={opts.customColor}
              onChange={(e) => set("customColor", e.target.value)}
              placeholder="Custom color (hex, e.g. #123456)"
            />
            <SelectInput
              value={opts.style}
              onChange={(v) => set("style", v)}
              options={BADGE_STYLES}
            />
            <TextInput
              value={opts.icon}
              onChange={(e) => set("icon", e.target.value)}
              placeholder="Icon (e.g. react, npm, github)"
            />
          </div>
          <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-2">
            Custom color overrides the named color. Icons use simple-icons slugs.
          </p>
        </Pane>

        <Pane title="Live Preview">
          <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl p-4 flex items-center justify-center min-h-[64px]">
            <img src={url} alt="Badge preview" className="max-w-full h-auto" />
          </div>
        </Pane>

        <CodeOutput value={url} filename="badge-url.txt" label="Shield URL" />
        <CodeOutput value={markdown} filename="badge.md" label="Markdown Embed" />
      </div>
    </ToolLayout>
  );
}