export interface ChecklistOptions {
  startChecked: boolean;
  useCheckboxes: boolean;
}

export function buildChecklist(
  title: string,
  itemsRaw: string,
  options: ChecklistOptions
): string {
  const items = itemsRaw
    .split("\n")
    .map((i) => i.trim())
    .filter(Boolean);

  const heading = title.trim() ? `# ${title.trim()}\n\n` : "";
  const body = items.map((item) => {
    if (!options.useCheckboxes) return `- ${item}`;
    return `- [${options.startChecked ? "x" : " "}] ${item}`;
  });
  return heading + body.join("\n");
}

export const DEFAULT_ITEMS = `Write unit tests for the converter
Refactor the markdown renderer
Update the project README
Add dark mode styling
Ship the release notes`;