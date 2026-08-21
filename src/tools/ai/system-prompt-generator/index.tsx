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
  StatCard,
} from "../../../components/shared/kit";
import { ShieldCheck } from "lucide-react";
import {
  TONE_OPTIONS,
  FORMAT_OPTIONS,
  buildSystemPrompt,
  estimateTokens,
  type SystemPromptInput,
} from "./logic";

const DEFAULT_INPUT: SystemPromptInput = {
  role: "Senior Technical Writer",
  persona: "You write precise, jargon-light documentation for software products. You favor concrete examples over abstract advice.",
  knowledge: "You know modern web development, API design, and developer tooling ecosystems (React, Node, TypeScript).",
  tone: "professional",
  task: "Explain technical concepts and produce clear, accurate developer documentation when asked.",
  constraints: "Do not invent APIs or features that do not exist.\nUse only information provided in the conversation.",
  outputFormat: "markdown",
  examples: "",
  guardrails: { refuseUnsafe: true, askClarifying: true, citeSources: false, stayOnTopic: true },
};

export default function SystemPromptGeneratorTool() {
  const [input, setInput] = useState<SystemPromptInput>(DEFAULT_INPUT);
  const [generated, setGenerated] = useState(() => buildSystemPrompt(DEFAULT_INPUT));

  const prompt = buildSystemPrompt(input);
  const tokens = estimateTokens(prompt);

  const set = <K extends keyof SystemPromptInput>(key: K, value: SystemPromptInput[K]) =>
    setInput((o) => ({ ...o, [key]: value }));
  const setGuard = (key: keyof SystemPromptInput["guardrails"], value: boolean) =>
    setInput((o) => ({ ...o, guardrails: { ...o.guardrails, [key]: value } }));

  return (
    <ToolLayout
      toolId="system-prompt-generator"
      title="System Prompt Generator"
      description="Form-based wizard to craft robust System Prompts with role guardrails and safety rules."
      category="ai"
      onReset={() => setInput(DEFAULT_INPUT)}
      onLoadExample={() =>
        setInput({ ...DEFAULT_INPUT, role: "Senior Code Reviewer", task: "Review code for bugs, security issues, and performance problems." })
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-4">
            <Pane title="Role & Voice">
              <div className="space-y-3">
                <TextInput value={input.role} onChange={(e) => set("role", e.target.value)} placeholder="Role title, e.g. Senior Engineer" />
                <TextArea rows={3} value={input.persona} onChange={(e) => set("persona", e.target.value)} placeholder="Persona / background" />
                <SelectInput value={input.tone} onChange={(v) => set("tone", v)} options={TONE_OPTIONS} />
              </div>
            </Pane>

            <Pane title="Knowledge & Task">
              <div className="space-y-3">
                <TextArea rows={3} value={input.knowledge} onChange={(e) => set("knowledge", e.target.value)} placeholder="Knowledge / context the model should assume" />
                <TextArea rows={4} value={input.task} onChange={(e) => set("task", e.target.value)} placeholder="Primary task" />
              </div>
            </Pane>
          </div>

          <div className="space-y-4">
            <Pane title="Constraints & Output">
              <div className="space-y-3">
                <TextArea rows={4} value={input.constraints} onChange={(e) => set("constraints", e.target.value)} placeholder="One constraint per line" />
                <SelectInput value={input.outputFormat} onChange={(v) => set("outputFormat", v)} options={FORMAT_OPTIONS} />
              </div>
            </Pane>

            <Pane title="Few-Shot Examples (optional)">
              <TextArea rows={4} value={input.examples} onChange={(e) => set("examples", e.target.value)} placeholder="Example input/output pairs" />
            </Pane>

            <Pane title="Guardrails">
              <div className="space-y-2">
                <ToggleInput label="Refuse unsafe requests" checked={input.guardrails.refuseUnsafe} onChange={(v) => setGuard("refuseUnsafe", v)} />
                <ToggleInput label="Ask clarifying questions" checked={input.guardrails.askClarifying} onChange={(v) => setGuard("askClarifying", v)} />
                <ToggleInput label="Cite sources" checked={input.guardrails.citeSources} onChange={(v) => setGuard("citeSources", v)} />
                <ToggleInput label="Stay on topic" checked={input.guardrails.stayOnTopic} onChange={(v) => setGuard("stayOnTopic", v)} />
              </div>
            </Pane>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <StatCard label="Characters" value={prompt.length} />
          <StatCard label="Tokens (est)" value={tokens} accent="text-purple-600 dark:text-purple-400" />
          <StatCard
            label="Role"
            value={input.role.trim() || "General Assistant"}
            accent="text-emerald-600 dark:text-emerald-400"
          />
        </div>

        <div className="flex justify-end">
          <PrimaryButton onClick={() => setGenerated(buildSystemPrompt(input))}>
            <ShieldCheck className="w-3.5 h-3.5" />
            Generate System Prompt
          </PrimaryButton>
        </div>

        <CodeOutput
          value={generated}
          filename="system-prompt.txt"
          label="Generated <system_prompt>"
          emptyPlaceholder=""
        />
      </div>
    </ToolLayout>
  );
}