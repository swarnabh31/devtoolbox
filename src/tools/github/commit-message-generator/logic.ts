export interface CommitType {
  value: string;
  label: string;
}

export const COMMIT_TYPES: CommitType[] = [
  { value: "feat", label: "feat — New feature" },
  { value: "fix", label: "fix — Bug fix" },
  { value: "docs", label: "docs — Documentation only" },
  { value: "style", label: "style — Formatting / whitespace" },
  { value: "refactor", label: "refactor — Code change that neither fixes a bug nor adds a feature" },
  { value: "perf", label: "perf — Performance improvement" },
  { value: "test", label: "test — Adding or updating tests" },
  { value: "build", label: "build — Build system or external dependencies" },
  { value: "ci", label: "ci — CI configuration files and scripts" },
  { value: "chore", label: "chore — Maintenance tasks" },
  { value: "revert", label: "revert — Reverts a previous commit" },
];

export interface CommitInput {
  type: string;
  scope: string;
  subject: string;
  body: string;
  breaking: boolean;
  footer: string;
}

export interface CommitResult {
  message: string;
  warnings: string[];
}

export function buildCommitMessage(input: CommitInput): CommitResult {
  const warnings: string[] = [];
  const type = input.type.trim() || "feat";
  const scope = input.scope.trim();
  const subject = input.subject.trim();

  if (!subject) warnings.push("Subject is required for a valid commit message.");
  if (subject && subject.length > 50) {
    warnings.push(`Subject is ${subject.length} characters — Conventional Commits recommends ≤ 50.`);
  }
  if (scope && !/^[a-z0-9][a-z0-9-]*$/.test(scope)) {
    warnings.push("Scope should be lowercase, starting with a letter/digit, using only dashes.");
  }

  const header = `${type}${scope ? `(${scope})` : ""}${input.breaking ? "!" : ""}: ${subject}`;
  const lines: string[] = [header];

  const body = input.body.trim();
  if (body) lines.push("", body);

  if (input.breaking) {
    const footer = input.footer.trim();
    if (footer) lines.push("", `BREAKING CHANGE: ${footer}`);
    else {
      lines.push("", "BREAKING CHANGE: <describe the breaking change>");
      warnings.push("Breaking change enabled — describe the impact in the BREAKING CHANGE footer.");
    }
  }

  return { message: lines.join("\n"), warnings };
}