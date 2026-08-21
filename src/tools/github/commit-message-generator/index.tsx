import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextInput,
  TextArea,
  SelectInput,
  ToggleInput,
  Pane,
  CodeOutput,
  PrimaryButton,
} from "../../../components/shared/kit";
import { GitCommitHorizontal } from "lucide-react";
import {
  COMMIT_TYPES,
  buildCommitMessage,
  type CommitInput,
  type CommitResult,
} from "./logic";

const DEFAULT_INPUT: CommitInput = {
  type: "feat",
  scope: "",
  subject: "",
  body: "",
  breaking: false,
  footer: "",
};

export default function CommitMessageGeneratorTool() {
  const [input, setInput] = useState<CommitInput>(DEFAULT_INPUT);
  const [result, setResult] = useState<CommitResult>({ message: "", warnings: [] });

  const generate = () => setResult(buildCommitMessage(input));

  const subjectLen = input.subject.trim().length;
  const subjectOk = subjectLen === 0 || subjectLen <= 50;

  const set = <K extends keyof CommitInput>(key: K, value: CommitInput[K]) =>
    setInput((o) => ({ ...o, [key]: value }));

  return (
    <ToolLayout
      toolId="commit-message-generator"
      title="Commit Message Generator"
      description="Format git commit messages adhering to Conventional Commits standard (feat, fix, docs, refactor)."
      category="github"
      onReset={() => {
        setInput(DEFAULT_INPUT);
        setResult({ message: "", warnings: [] });
      }}
      onLoadExample={() => {
        setInput({
          type: "fix",
          scope: "auth",
          subject: "prevent token refresh race condition",
          body: "Guard the token refresh call so concurrent requests share a single in-flight refresh promise.",
          breaking: false,
          footer: "",
        });
        setResult(
          buildCommitMessage({
            type: "fix",
            scope: "auth",
            subject: "prevent token refresh race condition",
            body: "Guard the token refresh call so concurrent requests share a single in-flight refresh promise.",
            breaking: false,
            footer: "",
          })
        );
      }}
    >
      <div className="space-y-4">
        <Pane title="Commit Details">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <SelectInput
                value={input.type}
                onChange={(v) => set("type", v)}
                options={COMMIT_TYPES.map((t) => ({ value: t.value, label: t.label }))}
              />
              <TextInput
                value={input.scope}
                onChange={(e) => set("scope", e.target.value)}
                placeholder="Scope (optional, e.g. auth)"
              />
              <TextInput
                value={input.subject}
                onChange={(e) => set("subject", e.target.value)}
                placeholder="Short subject (imperative, ≤ 50 chars)"
              />
            </div>
            <div className="flex items-center justify-between">
              <p
                className={`text-[11px] font-mono ${
                  subjectOk ? "text-neutral-400 dark:text-neutral-500" : "text-red-500"
                }`}
              >
                Subject length: {subjectLen} / 50
              </p>
              <ToggleInput
                label="Breaking Change"
                checked={input.breaking}
                onChange={(v) => set("breaking", v)}
                hint="Adds '!' after type and a BREAKING CHANGE footer"
              />
            </div>
            <TextArea
              rows={4}
              value={input.body}
              onChange={(e) => set("body", e.target.value)}
              placeholder="Long description (optional) — one blank line after the subject."
            />
            {input.breaking && (
              <TextInput
                value={input.footer}
                onChange={(e) => set("footer", e.target.value)}
                placeholder="What breaks for downstream consumers?"
              />
            )}
            <PrimaryButton onClick={generate}>
              <GitCommitHorizontal className="w-3.5 h-3.5" />
              Generate Commit Message
            </PrimaryButton>
          </div>
        </Pane>

        {result.warnings.length > 0 && (
          <div className="p-4 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-1">
            {result.warnings.map((w, i) => (
              <p key={i} className="text-[11px] font-mono text-amber-500">
                {w}
              </p>
            ))}
          </div>
        )}

        <CodeOutput
          value={result.message}
          filename="commit-message.txt"
          label="Generated Commit Message"
          emptyPlaceholder="Fill in the details above and generate a commit message."
        />
      </div>
    </ToolLayout>
  );
}