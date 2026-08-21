export function sanitizeHtml(html: string): string {
  return html
    .replace(
      /<\s*(script|iframe|object|embed)\b[^>]*>[\s\S]*?<\s*\/\s*(script|iframe|object|embed)\s*>/gi,
      ""
    )
    .replace(/<\s*(script|iframe|object|embed)\b[^>]*\/?>/gi, "");
}

export interface MdStats {
  words: number;
  chars: number;
  lines: number;
  paragraphs: number;
}

export function countMarkdownStats(md: string): MdStats {
  const trimmed = md.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const chars = md.length;
  const lines = md ? md.split("\n").length : 0;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
  return { words, chars, lines, paragraphs };
}

export const SAMPLE_MARKDOWN = `# Welcome to DevToolbox

A **live Markdown editor** built for developers.

## Features

- Instant HTML preview
- Word and character stats
- Safe by default: scripts are stripped before rendering

> Type on the left, watch the magic on the right.

\`\`\`js
const tool = "DevToolbox";
console.log(tool);
\`\`\`

[Read the docs](https://example.com) and stay productive.`;