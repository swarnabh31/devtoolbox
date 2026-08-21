import hljs from "highlight.js";

export interface HighlightResult {
  success: boolean;
  html: string;
  language: string;
  error?: string;
}

const SUPPORTED: Record<string, string> = {
  javascript: "javascript",
  typescript: "typescript",
  python: "python",
  json: "json",
  html: "xml",
  css: "css",
  bash: "bash",
  markdown: "markdown",
  yaml: "yaml",
  java: "java",
  go: "go",
  rust: "rust",
  sql: "sql",
};

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function highlightCode(code: string, language: string): HighlightResult {
  if (!code.trim()) {
    return { success: false, html: "", language: language === "auto" ? "plaintext" : language, error: "Input code is empty" };
  }
  try {
    if (language === "auto") {
      const res = hljs.highlightAuto(code);
      return { success: true, html: res.value, language: res.language ?? "plaintext" };
    }
    const lang = SUPPORTED[language];
    if (!lang || !hljs.getLanguage(lang)) {
      return { success: false, html: escapeHtml(code), language, error: `Unsupported or unknown language "${language}"` };
    }
    const res = hljs.highlight(code, { language: lang, ignoreIllegals: true });
    return { success: true, html: res.value, language: lang };
  } catch (e) {
    return {
      success: false,
      html: escapeHtml(code),
      language,
      error: e instanceof Error ? e.message : "Failed to highlight code",
    };
  }
}

export function wrapHtml(html: string, language: string): string {
  return `<pre><code class="hljs language-${language}">${html}</code></pre>`;
}

export function scopeThemeCss(css: string, scopeClass: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/([^{]+)\{/g, (match, selectors: string) => {
      const scoped = selectors
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((sel) => `${scopeClass} ${sel}`)
        .join(", ");
      return `${scoped} {`;
    });
}

export const SAMPLE_CODE = `// fibonacci with memoization
function fibonacci(n: number): number {
  if (n < 2) return n;
  const memo = [0, 1];
  for (let i = 2; i <= n; i++) {
    memo[i] = memo[i - 1] + memo[i - 2];
  }
  return memo[n];
}

console.log(fibonacci(10)); // 55`;

export const SAMPLE_HTML = `<pre><code class="hljs language-typescript">${escapeHtml(SAMPLE_CODE)}</code></pre>`;