import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextInput,
  TextArea,
  SelectInput,
  CheckInput,
  Pane,
  CodeOutput,
} from "../../../components/shared/kit";
import { marked } from "marked";
import { buildReadme, LICENSE_OPTIONS, type ReadmeOptions } from "./logic";

const SAMPLE: ReadmeOptions = {
  projectName: "devtoolbox",
  tagline: "A growing collection of free developer utilities for everyday tasks.",
  features: "URL encode/decode\nJSON formatting & minification\nTimezone conversion\nCommit message generation",
  installSteps: "git clone https://github.com/you/devtoolbox.git\ncd devtoolbox\nnpm install\nnpm run dev",
  usage: "npm run dev\n# open http://localhost:3000\nnpm run build",
  license: "MIT",
  liveDemo: "https://devtoolbox.example.com",
  twitterHandle: "you",
  badges: { build: true, npm: true, license: true, docs: true, twitter: true },
};

export default function ReadmeGeneratorTool() {
  const [opts, setOpts] = useState<ReadmeOptions>(SAMPLE);

  const readme = buildReadme(opts);
  const html = marked.parse(readme) as string;

  const set = <K extends keyof ReadmeOptions>(key: K, value: ReadmeOptions[K]) =>
    setOpts((o) => ({ ...o, [key]: value }));
  const setBadge = (key: keyof ReadmeOptions["badges"], value: boolean) =>
    setOpts((o) => ({ ...o, badges: { ...o.badges, [key]: value } }));

  return (
    <ToolLayout
      toolId="readme-generator"
      title="README Generator"
      description="Interactive form to build structured open-source project READMEs with shields, features, and docs."
      category="github"
      onReset={() => setOpts(SAMPLE)}
      onLoadExample={() => setOpts(SAMPLE)}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Pane title="Project Details">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <TextInput
                  value={opts.projectName}
                  onChange={(e) => set("projectName", e.target.value)}
                  placeholder="project-name"
                />
                <SelectInput
                  value={opts.license}
                  onChange={(v) => set("license", v)}
                  options={LICENSE_OPTIONS}
                />
              </div>
              <TextInput
                value={opts.tagline}
                onChange={(e) => set("tagline", e.target.value)}
                placeholder="One-line description / tagline"
              />
              <div className="grid grid-cols-2 gap-3">
                <TextInput
                  value={opts.liveDemo}
                  onChange={(e) => set("liveDemo", e.target.value)}
                  placeholder="Live demo URL (optional)"
                />
                <TextInput
                  value={opts.twitterHandle}
                  onChange={(e) => set("twitterHandle", e.target.value)}
                  placeholder="Twitter handle (optional)"
                />
              </div>
            </div>
          </Pane>

          <Pane title="Badges">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <CheckInput label="Build Passing" checked={opts.badges.build} onChange={(v) => setBadge("build", v)} />
              <CheckInput label="npm Version" checked={opts.badges.npm} onChange={(v) => setBadge("npm", v)} />
              <CheckInput label="License" checked={opts.badges.license} onChange={(v) => setBadge("license", v)} />
              <CheckInput label="Docs" checked={opts.badges.docs} onChange={(v) => setBadge("docs", v)} />
              <CheckInput label="Twitter Follow" checked={opts.badges.twitter} onChange={(v) => setBadge("twitter", v)} />
            </div>
          </Pane>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Pane title="Features (one per line)">
            <TextArea
              rows={6}
              value={opts.features}
              onChange={(e) => set("features", e.target.value)}
              placeholder={"Fast URL encoding\nDark mode UI"}
            />
          </Pane>
          <Pane title="Installation Steps">
            <TextArea
              rows={6}
              value={opts.installSteps}
              onChange={(e) => set("installSteps", e.target.value)}
              placeholder={"git clone ...\nnpm install"}
            />
          </Pane>
          <Pane title="Usage">
            <TextArea
              rows={6}
              value={opts.usage}
              onChange={(e) => set("usage", e.target.value)}
              placeholder={"npm run dev"}
            />
          </Pane>
        </div>

        <Pane title="Generated README">
          <div
            className="prose prose-sm dark:prose-invert max-w-none bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-2xl p-5 overflow-x-auto text-sm text-neutral-900 dark:text-neutral-100"
            dangerouslySetInnerHTML={{ __html: html }}
          />
          <CodeOutput
            value={readme}
            filename="README.md"
            label="Markdown Source"
            emptyPlaceholder=""
          />
        </Pane>
      </div>
    </ToolLayout>
  );
}