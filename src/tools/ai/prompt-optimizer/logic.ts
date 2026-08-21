export interface CriterionScore {
  key: string;
  label: string;
  score: number;
  suggestion: string;
}

export interface PromptAnalysis {
  score: number;
  criteria: CriterionScore[];
  suggestions: string[];
  optimized: string;
}

const VAGUE_WORDS = ["stuff", "things", "something", "etc", "some", "kind of", "sort of", "maybe", "whatever", "nice", "good"];

function countMatches(text: string, regex: RegExp): number {
  const m = text.match(regex);
  return m ? m.length : 0;
}

function wordCount(text: string): number {
  const m = text.trim().match(/\S+/g);
  return m ? m.length : 0;
}

function sentenceCount(text: string): number {
  const m = text.trim().match(/[^.!?]+[.!?]+/g);
  return m ? m.length : 1;
}

export function analyzePrompt(prompt: string): PromptAnalysis {
  const text = prompt.trim();
  const lower = text.toLowerCase();
  const words = wordCount(text);

  const criteria: CriterionScore[] = [];

  const hasQuestion = /\?/.test(text);
  const hasImperative = /(^|\n)\s*(write|create|build|generate|explain|list|summarize|convert|fix|refactor|compare|calculate|analyze|draft|design|implement|show|describe|give)/.test(text);
  let clarity = 0;
  if (words >= 10) clarity += 30;
  if (hasQuestion) clarity += 35;
  else if (hasImperative) clarity += 40;
  if (clarity > 0) {
    const vague = VAGUE_WORDS.filter((w) => lower.includes(w)).length;
    clarity += Math.max(0, 30 - vague * 12);
  }
  clarity = Math.min(100, clarity);
  criteria.push({
    key: "clarity",
    label: "Clarity",
    score: clarity,
    suggestion:
      clarity >= 70
        ? "Prompt is clear and actionable."
        : "Start with an imperative verb (\"Write\", \"Compare\") and replace vague words like \"stuff\" or \"etc.\" with specifics.",
  });

  const rolePhrases = ["as a", "you are", "you are a", "act as", "your role", "pretend you"];
  const hasRole = rolePhrases.some((p) => lower.includes(p));
  const roleScore = hasRole ? 100 : words >= 30 ? 50 : 20;
  criteria.push({
    key: "role",
    label: "Role Definition",
    score: roleScore,
    suggestion: hasRole
      ? "A role/identity is defined."
      : "Add a role (e.g. \"Act as a senior TypeScript engineer\") so the model knows who it is being.",
  });

  const contextScore = Math.min(100, Math.round((words / 60) * 100));
  criteria.push({
    key: "context",
    label: "Context",
    score: contextScore,
    suggestion:
      contextScore >= 60
        ? "Enough background is provided."
        : "Add background: what you're building, existing constraints, or relevant inputs so the model has the full picture.",
  });

  const constraintSignals =
    countMatches(lower, /do not|don't|avoid|must|should not|shall|never|only|except|without/g) +
    countMatches(text, /\b\d+\.\s+\S|\b[-*]\s+\d/g);
  const constraintScore = Math.min(100, 20 + constraintSignals * 25);
  criteria.push({
    key: "constraints",
    label: "Constraints",
    score: constraintScore,
    suggestion:
      constraintScore >= 60
        ? "Constraints are specified."
        : "List explicit do's and don'ts (\"Do not...\", \"Must...\") or numbered requirements so the output respects boundaries.",
  });

  const formatKeywords = ["json", "list", "table", "code", "markdown", "csv", "bullet", "yaml", "xml", "string", "array", "paragraph"];
  const formatHits = formatKeywords.filter((k) => lower.includes(k)).length;
  const formatScore = formatHits > 0 ? 30 + formatHits * 25 : 10;
  criteria.push({
    key: "format",
    label: "Output Format",
    score: Math.min(100, formatScore),
    suggestion:
      formatScore > 50
        ? "Output format is specified."
        : "Specify the output format (JSON, list, table, code, plain text) so the answer matches how you'll use it.",
  });

  const exampleSignals = ["example", "for instance", "e.g.", "i.e.", "sample", "here's", "here is", "like this"];
  const exampleHits = exampleSignals.filter((p) => lower.includes(p)).length;
  const exampleScore = Math.min(100, exampleHits * 50);
  criteria.push({
    key: "examples",
    label: "Examples",
    score: exampleScore,
    suggestion:
      exampleScore >= 50
        ? "Examples are included."
        : "Add 1–2 concrete examples (input → expected output) to anchor the model's response.",
  });

  const total = criteria.reduce((sum, c) => sum + c.score, 0);
  const score = Math.round(total / criteria.length);

  const suggestions: string[] = [];
  criteria.forEach((c) => {
    if (c.score < 60) suggestions.push(c.suggestion);
  });
  if (sentenceCount(text) > 6) {
    suggestions.push("The prompt is long — split it into a short task, a context block, and a list of requirements.");
  }
  if (words < 5) {
    suggestions.push("The prompt is very short — a few sentences of context will dramatically improve results.");
  }

  const optimized = buildOptimized(text, lower, criteria);

  return { score, criteria, suggestions, optimized };
}

function buildOptimized(text: string, lower: string, criteria: CriterionScore[]): string {
  const byKey = Object.fromEntries(criteria.map((c) => [c.key, c]));
  const blocks: string[] = [];

  const roleSuggestion =
    lower.includes("as a") || lower.includes("you are") || lower.includes("act as")
      ? ""
      : "Act as an expert in the relevant domain.\n";

  blocks.push("# Instructions", `${roleSuggestion}${text}`.replace(/^\n+|\n+$/g, ""));

  if (byKey.context.score < 60) {
    blocks.push("# Context", "Describe the project or scenario this is part of, including any relevant inputs or background.");
  }

  if (byKey.constraints.score < 60) {
    blocks.push(
      "# Constraints",
      "- Be precise and complete.\n- Do not invent facts or code that doesn't run.\n- Stay within the scope of the request."
    );
  }

  if (byKey.format.score < 60) {
    blocks.push("# Output Format", "Return a clear, well-structured response (markdown with headings/bullets is fine).");
  }

  if (byKey.examples.score < 60) {
    blocks.push("# Examples", "Include one short example showing the expected shape of the answer.");
  }

  return blocks.join("\n\n") + "\n";
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.replace(/\s+/g, " ").length / 4);
}