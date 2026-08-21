const PLACEHOLDER_REGEX = /\{\{\s*([\w-]+)\s*\}\}/g;

export function detectVariables(template: string): string[] {
  const found = new Set<string>();
  const re = new RegExp(PLACEHOLDER_REGEX.source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(template)) !== null) {
    found.add(m[1]);
  }
  return Array.from(found).sort();
}

export interface InjectResult {
  output: string;
  missing: string[];
  leftovers: string[];
}

export function injectVariables(
  template: string,
  values: Record<string, string>
): InjectResult {
  const output = template.replace(
    /\{\{\s*([\w-]+)\s*\}\}/g,
    (_match, name: string) => values[name] ?? ""
  );

  const missing: string[] = [];
  const re = new RegExp(PLACEHOLDER_REGEX.source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(template)) !== null) {
    const name = m[1];
    if (!(values[name] ?? "").trim() && !missing.includes(name)) missing.push(name);
  }

  const leftovers: string[] = [];
  const leftoverRe = new RegExp(PLACEHOLDER_REGEX.source, "g");
  let lm: RegExpExecArray | null;
  while ((lm = leftoverRe.exec(output)) !== null) {
    leftovers.push(lm[0]);
  }

  return { output, missing, leftovers };
}

export const SAMPLE_TEMPLATE = `Write a {{tone}} {{format}} about {{topic}} for an audience of {{audience}}.

Key points to cover:
- Why {{topic}} matters
- Three actionable steps to get started

Requirements:
- Keep it under {{max_words}} words
- Use real-world examples`;

export const SAMPLE_VALUES: Record<string, string> = {
  topic: "vector databases",
  tone: "friendly",
  format: "blog post",
  audience: "backend engineers",
  max_words: "500",
};