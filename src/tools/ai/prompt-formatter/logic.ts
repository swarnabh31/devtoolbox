export interface FormatPromptOptions {
  wrapXml: boolean;
  addSystemRole: boolean;
  addOutputFormat: boolean;
  addExamplesBlock: boolean;
}

export function formatPrompt(
  rawPrompt: string,
  options: FormatPromptOptions
): string {
  if (!rawPrompt.trim()) return "";

  let formatted = "";

  if (options.addSystemRole) {
    formatted += `<system_instruction>\nYou are an expert assistant. Follow instructions strictly and accurately.\n</system_instruction>\n\n`;
  }

  if (options.wrapXml) {
    formatted += `<user_prompt>\n${rawPrompt.trim()}\n</user_prompt>`;
  } else {
    formatted += rawPrompt.trim();
  }

  if (options.addExamplesBlock) {
    formatted += `\n\n<examples>\n<!-- Provide 1-2 few-shot examples here -->\nInput: example input\nOutput: expected output\n</examples>`;
  }

  if (options.addOutputFormat) {
    formatted += `\n\n<output_specification>\nProvide response in structured JSON or Markdown code block.\n</output_specification>`;
  }

  return formatted;
}
