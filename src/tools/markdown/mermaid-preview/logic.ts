export const SAMPLE_MERMAID = `flowchart TD
  A[Start] --> B{Is it working?}
  B -->|Yes| C[Ship it 🚀]
  B -->|No| D[Debug]
  D --> A`;

export function formatMermaidError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const first = msg.split("\n").find((l) => l.trim());
  return (first ?? "Failed to render diagram").slice(0, 400);
}