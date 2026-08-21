export interface SystemPromptInput {
  role: string;
  persona: string;
  knowledge: string;
  tone: string;
  task: string;
  constraints: string;
  outputFormat: string;
  examples: string;
  guardrails: {
    refuseUnsafe: boolean;
    askClarifying: boolean;
    citeSources: boolean;
    stayOnTopic: boolean;
  };
}

export const TONE_OPTIONS = [
  { value: "professional", label: "Professional" },
  { value: "friendly", label: "Friendly" },
  { value: "concise", label: "Concise" },
  { value: "technical", label: "Technical" },
  { value: "creative", label: "Creative" },
];

export const FORMAT_OPTIONS = [
  { value: "markdown", label: "Markdown" },
  { value: "json", label: "JSON" },
  { value: "plain text", label: "Plain text" },
  { value: "list", label: "List" },
  { value: "table", label: "Table" },
  { value: "code", label: "Code" },
];

function block(name: string, content: string): string {
  return `<${name}>${content}</${name}>`;
}

export function buildSystemPrompt(input: SystemPromptInput): string {
  const lines: string[] = ["<system_prompt>"];

  lines.push(block("role", input.role.trim() || "General Assistant"));

  if (input.persona.trim()) {
    lines.push("", block("persona", input.persona.trim()));
  }
  if (input.knowledge.trim()) {
    lines.push("", block("knowledge", input.knowledge.trim()));
  }

  lines.push("", block("tone", input.tone));

  if (input.task.trim()) {
    lines.push("", block("task", input.task.trim()));
  }

  if (input.constraints.trim()) {
    const constraintLines = input.constraints
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const rendered = constraintLines.map((l) => `- ${l}`).join("\n");
    lines.push("", block("constraints", "\n" + rendered + "\n"));
  }

  lines.push("", block("output_format", input.outputFormat));

  if (input.examples.trim()) {
    lines.push("", block("examples", input.examples.trim()));
  }

  const guardrails: string[] = [];
  if (input.guardrails.refuseUnsafe) guardrails.push("Refuse unsafe, illegal, or harmful requests and explain why.");
  if (input.guardrails.askClarifying) guardrails.push("Ask clarifying questions when the request is ambiguous.");
  if (input.guardrails.citeSources) guardrails.push("Cite sources when making factual claims.");
  if (input.guardrails.stayOnTopic) guardrails.push("Stay strictly on topic and avoid digressions.");
  if (guardrails.length > 0) {
    lines.push("", block("guardrails", "\n" + guardrails.map((g) => `- ${g}`).join("\n") + "\n"));
  }

  lines.push("", "</system_prompt>");
  return lines.join("\n") + "\n";
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.replace(/\s+/g, " ").length / 4);
}