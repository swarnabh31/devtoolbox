import { marked } from "marked";

export interface MdToHtmlResult {
  success: boolean;
  html: string;
  error?: string;
  bytes: number;
  elements: number;
}

export function sanitizeHtml(html: string): string {
  return html
    .replace(
      /<\s*(script|iframe|object|embed)\b[^>]*>[\s\S]*?<\s*\/\s*(script|iframe|object|embed)\s*>/gi,
      ""
    )
    .replace(/<\s*(script|iframe|object|embed)\b[^>]*\/?>/gi, "");
}

export function escapeInlineHtml(markdown: string): string {
  const fences: string[] = [];
  const protectedInput = markdown.replace(/```[\s\S]*?```/g, (m) => {
    fences.push(m);
    return `\u0000FENCE${fences.length - 1}\u0000`;
  });
  const escaped = protectedInput
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped.replace(/\u0000FENCE(\d+)\u0000/g, (_, i: string) => fences[Number(i)] ?? "");
}

export function markdownToHtml(
  input: string,
  opts: { gfm: boolean; breaks: boolean; escapeHtml: boolean }
): MdToHtmlResult {
  if (!input.trim()) {
    return { success: false, html: "", error: "Input Markdown is empty", bytes: 0, elements: 0 };
  }
  try {
    const source = opts.escapeHtml ? escapeInlineHtml(input) : input;
    const raw = marked.parse(source, { gfm: opts.gfm, breaks: opts.breaks }) as string;
    const html = sanitizeHtml(raw);
    const holder = document.createElement("div");
    holder.innerHTML = html;
    return {
      success: true,
      html,
      bytes: new Blob([html]).size,
      elements: holder.querySelectorAll("*").length,
    };
  } catch (e) {
    return {
      success: false,
      html: "",
      error: e instanceof Error ? e.message : "Failed to parse Markdown",
      bytes: 0,
      elements: 0,
    };
  }
}

export const SAMPLE_MARKDOWN = `# Hello, Markdown

Convert **this** document into clean, semantic *HTML*.

- Lists work out of the box
- Tables too

| Feature | Status |
| ------- | ------ |
| GFM    | ✓      |

> Blockquotes, [links](https://example.com), and \`inline code\` all survive.

\`\`\`ts
const tools: string[] = ["markdown", "html"];
\`\`\``;