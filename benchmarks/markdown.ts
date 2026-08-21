import type { Suite } from "./core";
import {
  expect,
  expectEqual,
  expectDeepEqual,
  expectIncludes,
} from "./helpers";

import { buildChecklist, DEFAULT_ITEMS } from "../src/tools/markdown/checklist-generator/logic";
import { htmlToMarkdown, collapseSpace } from "../src/tools/markdown/html-to-markdown/logic";
import { sanitizeHtml as editorSanitize, countMarkdownStats } from "../src/tools/markdown/markdown-editor/logic";
import {
  buildMarkdownTable,
  escapeCell,
  resizeCells,
  DEFAULT_CELLS,
} from "../src/tools/markdown/markdown-table-generator/logic";
import {
  markdownToHtml,
  escapeInlineHtml,
  sanitizeHtml as htmlSanitize,
} from "../src/tools/markdown/markdown-to-html/logic";
import { formatMermaidError } from "../src/tools/markdown/mermaid-preview/logic";
import {
  highlightCode,
  escapeHtml as hlEscape,
  wrapHtml,
  scopeThemeCss,
} from "../src/tools/markdown/syntax-highlighter/logic";

export const suite: Suite = {
  category: "markdown",
  categoryLabel: "Markdown",
  tools: [
    {
      id: "checklist-generator",
      name: "Checklist Generator",
      note: "Wraps every input line with a fresh checkbox; does NOT preserve pre-existing [x] state in the source lines.",
      cases: [
        {
          name: "N items -> N unchecked checkboxes under a title",
          run: () => {
            const out = buildChecklist("Todo", "a\nb\nc", {
              startChecked: false,
              useCheckboxes: true,
            });
            expectEqual(out, "# Todo\n\n- [ ] a\n- [ ] b\n- [ ] c");
          },
          expect: "heading + one `- [ ]` line per item",
        },
        {
          name: "startChecked -> `- [x]` boxes",
          run: () => {
            const out = buildChecklist("Plan", "x", {
              startChecked: true,
              useCheckboxes: true,
            });
            expectIncludes(out, "- [x] x");
          },
          expect: "checked boxes when startChecked is true",
        },
        {
          name: "useCheckboxes off -> plain `- item`",
          run: () => {
            const out = buildChecklist("", "a\nb", {
              startChecked: false,
              useCheckboxes: false,
            });
            expectEqual(out, "- a\n- b");
          },
          expect: "plain bullets, no `[ ]` boxes",
        },
        {
          name: "no title suppresses the heading",
          run: () => {
            const out = buildChecklist("   ", "only", {
              startChecked: false,
              useCheckboxes: true,
            });
            expectEqual(out, "- [ ] only");
            expect(!out.includes("#"), "no heading when title is blank");
          },
          expect: "blank title -> body only",
        },
        {
          name: "empty items -> empty body (title-only or empty)",
          run: () => {
            expectEqual(
              buildChecklist("", "", { startChecked: false, useCheckboxes: true }),
              "",
            );
            expectIncludes(
              buildChecklist("T", "  \n  ", { startChecked: false, useCheckboxes: true }),
              "# T",
            );
          },
          expect: "no lines -> no bullet rows",
        },
        {
          name: "DEFAULT_ITEMS yields 5 rows",
          run: () => {
            const out = buildChecklist("Release", DEFAULT_ITEMS, {
              startChecked: true,
              useCheckboxes: true,
            });
            expectEqual(out.split("\n").filter((l) => l.startsWith("- [x]")).length, 5);
          },
          expect: "5 sample items -> 5 checked lines",
        },
      ],
    },
    {
      id: "html-to-markdown",
      name: "HTML to Markdown",
      note: "Core conversion uses DOMParser/Node, provided under Node by the jsdom bootstrap (dom-setup.ts). Both the pure collapseSpace helper and the real conversion paths are exercised.",
      cases: [
        {
          name: "collapseSpace normalizes runs of space/tab/newline",
          run: () => {
            expectEqual(collapseSpace("  a\t\tb\n\nc  "), "a b c");
            expectEqual(collapseSpace(""), "");
            expectEqual(collapseSpace("   \n\t  "), "");
          },
          expect: "whitespace runs collapse to single spaces, ends trimmed",
        },
        {
          name: "<h1>Hello</h1> -> # Hello",
          run: () => {
            expectEqual(htmlToMarkdown("<h1>Hello</h1>"), "# Hello");
          },
          expect: "h1 -> `# ` heading",
        },
        {
          name: "ul -> bulleted list",
          run: () => {
            expectEqual(htmlToMarkdown("<ul><li>a</li><li>b</li></ul>"), "- a\n- b");
          },
          expect: "one `- item` line per <li>",
        },
        {
          name: "strong/em -> **bold** / *italic*",
          run: () => {
            const out = htmlToMarkdown("<p><strong>b</strong> and <em>i</em></p>");
            expectEqual(out, "**b** and *i*");
          },
          expect: "**...** and *...* wrappers",
        },
        {
          name: "inline <br> survives as a newline",
          run: () => {
            expectEqual(htmlToMarkdown("<p>a<br>b</p>"), "a\nb");
          },
          expect: "<br> -> newline (hard-break collapses in final trim)",
        },
      ],
    },
    {
      id: "markdown-editor",
      name: "Markdown Editor (helpers)",
      note: "Live preview/render path is DOM-only and untested; only the pure sanitize + stats helpers are covered.",
      cases: [
        {
          name: "sanitizeHtml strips <script> blocks",
          run: () => {
            const out = editorSanitize('<p>ok</p><script>alert(1)</script>');
            expect(!out.includes("script"), "script removed");
            expectIncludes(out, "<p>ok</p>");
          },
          expect: "script content removed, safe markup kept",
        },
        {
          name: "sanitizeHtml strips self-closing <iframe/>",
          run: () => {
            const out = editorSanitize('<iframe src="x"></iframe>keep<embed src="y"/>');
            expect(!out.includes("iframe"), "iframe removed");
            expect(!out.includes("embed"), "embed removed");
            expectIncludes(out, "keep");
          },
          expect: "dangerous tags removed, text kept",
        },
        {
          name: "sanitizeHtml keeps harmless tags",
          run: () => {
            expectEqual(editorSanitize("<b>bold</b>"), "<b>bold</b>");
          },
          expect: "non-dangerous tags pass through",
        },
        {
          name: "countMarkdownStats single line",
          run: () => {
            expectDeepEqual(countMarkdownStats("Hello world"), {
              words: 2,
              chars: 11,
              lines: 1,
              paragraphs: 1,
            });
          },
          expect: "correct word/char/line/paragraph counts",
        },
        {
          name: "countMarkdownStats multi-paragraph",
          run: () => {
            const md = "para one\n\npara\ntwo here";
            const s = countMarkdownStats(md);
            expectEqual(s.words, 5);
            expectEqual(s.lines, 4);
            expectEqual(s.paragraphs, 2);
            expectEqual(s.chars, md.length);
          },
          expect: "blank-line-separated blocks count as paragraphs",
        },
        {
          name: "countMarkdownStats empty input",
          run: () => {
            expectDeepEqual(countMarkdownStats("   "), {
              words: 0,
              chars: 3,
              lines: 1,
              paragraphs: 0,
            });
          },
          expect: "blank -> 0 words, 0 paragraphs, 1 line",
        },
      ],
    },
    {
      id: "markdown-table-generator",
      name: "Markdown Table Generator",
      cases: [
        {
          name: "header + 3 cols, left align -> `:---` divider",
          run: () => {
            const out = buildMarkdownTable(DEFAULT_CELLS, "left", true);
            const lines = out.split("\n");
            expectEqual(lines.length, 5);
            expectEqual(lines[0], "| Product | Price | Stock |");
            expectEqual(lines[1], "| :--- | :--- | :--- |");
            expectEqual(lines[3], "| Mug | $9.99 | 88 |");
          },
          expect: "header + divider + 3 data rows",
        },
        {
          name: "center align -> `:---:`",
          run: () => {
            const out = buildMarkdownTable([["a", "b"], ["1", "2"]], "center", true);
            expectIncludes(out, ":---: | :---:");
          },
          expect: "center alignment markers",
        },
        {
          name: "right align -> `---:`",
          run: () => {
            const out = buildMarkdownTable([["h1", "h2"], ["x", "y"]], "right", true);
            expectIncludes(out, "---: | ---:");
          },
          expect: "right alignment markers",
        },
        {
          name: "empty cell renders as a blank column",
          run: () => {
            const out = buildMarkdownTable([["a", "b", "c"], ["1", "", "3"]], "right", true);
            expectIncludes(out, "| 1 |   | 3 |");
          },
          expect: "missing value -> empty pipe cell",
        },
        {
          name: "single column table",
          run: () => {
            const out = buildMarkdownTable([["H"], ["x"], ["y"]], "center", true);
            expectEqual(out, "| H |\n| :---: |\n| x |\n| y |");
          },
          expect: "one column header/divider/rows",
        },
        {
          name: "empty data -> empty string",
          run: () => {
            expectEqual(buildMarkdownTable([], "left", true), "");
          },
          expect: "no rows -> \"\"",
        },
        {
          name: "blank header cells render as an empty table shell",
          run: () => {
            expectEqual(
              buildMarkdownTable([["", ""]], "left", true),
              "|   |   |\n| :--- | :--- |",
            );
          },
          expect: "header row of blank cells + alignment divider",
        },
        {
          name: "escapeCell pipes + newlines",
          run: () => {
            expectEqual(escapeCell("a|b\nc"), "a\\|b c");
          },
          expect: "pipe escaped, newline -> space",
        },
        {
          name: "resizeCells pads to requested grid",
          run: () => {
            expectDeepEqual(resizeCells([["a", "b"]], 2, 3), [
              ["a", "b", ""],
              ["", "", ""],
            ]);
          },
          expect: "pads short rows, appends empty rows",
        },
      ],
    },
    {
      id: "markdown-to-html",
      name: "Markdown to HTML",
      note: "`markdownToHtml` uses document createElement + Blob sizing; under Node the jsdom bootstrap (dom-setup.ts) provides both. Escape/sanitize helpers and the real conversion path are exercised.",
      cases: [
        {
          name: "escapeInlineHtml basic entities",
          run: () => {
            expectEqual(escapeInlineHtml("<b>&x</b>"), "&lt;b&gt;&amp;x&lt;/b&gt;");
          },
          expect: "& < > -> &amp; &lt; &gt;",
        },
        {
          name: "escapeInlineHtml protects fenced code",
          run: () => {
            const src = "```\nraw <x>\n```";
            const out = escapeInlineHtml(src);
            expectIncludes(out, "raw <x>");
            expect(!out.includes("&lt;x&gt;"), "code fence content must not be escaped");
          },
          expect: "code fences are shielded from escaping",
        },
        {
          name: "sanitizeHtml strips <script>/iframe",
          run: () => {
            expectIncludes(htmlSanitize("<p>a</p><script>bad()</script>"), "<p>a</p>");
            expect(!htmlSanitize("<iframe src=e></iframe>x").includes("iframe"));
          },
          expect: "dangerous tags removed",
        },
        {
          name: "markdownToHtml heading -> <h1> (DOM)",
          run: () => {
            const res = markdownToHtml("# Hi", {
              gfm: true,
              breaks: false,
              escapeHtml: true,
            });
            expect(res.success === true, `expected success, got ${res.error}`);
            expectIncludes(res.html, "<h1>Hi</h1>");
          },
          expect: "heading renders to <h1>",
        },
      ],
    },
    {
      id: "mermaid-preview",
      name: "Mermaid Preview",
      note: "Diagram rendering/mermaid.run executes in the browser; only the pure error-formatting helper is covered here.",
      cases: [
        {
          name: "first line of an Error is used",
          run: () => {
            expectEqual(formatMermaidError(new Error("boom\nsecond")), "boom");
          },
          expect: "first non-empty line, trimmed",
        },
        {
          name: "non-Error input stringified",
          run: () => {
            expectEqual(formatMermaidError("line1\n\nline2"), "line1");
            expectEqual(formatMermaidError(42), "42");
          },
          expect: "value via String(), first line",
        },
        {
          name: "empty -> fallback message",
          run: () => {
            expectEqual(formatMermaidError(""), "Failed to render diagram");
          },
          expect: "blank -> default message",
        },
        {
          name: "output capped at 400 chars",
          run: () => {
            const long = "x".repeat(1000);
            expectEqual(formatMermaidError(long).length, 400);
          },
          expect: "message truncated to 400 chars",
        },
      ],
    },
    {
      id: "syntax-highlighter",
      name: "Syntax Highlighter",
      cases: [
        {
          name: "javascript -> keyword spans",
          run: () => {
            const r = highlightCode("function foo() {}", "javascript");
            expect(r.success === true, r.error);
            expectEqual(r.language, "javascript");
            expectIncludes(r.html, "hljs-keyword");
            expectIncludes(r.html, "function");
          },
          expect: "hljs-keyword span for `function`",
        },
        {
          name: "python -> def keyword",
          run: () => {
            const r = highlightCode("def foo():\n    return 1", "python");
            expect(r.success === true, r.error);
            expectEqual(r.language, "python");
            expectIncludes(r.html, "hljs-keyword");
          },
          expect: "hljs tokens present for python",
        },
        {
          name: "css -> highlighted",
          run: () => {
            const r = highlightCode("body { color: red; }", "css");
            expect(r.success === true, r.error);
            expectEqual(r.language, "css");
            expectIncludes(r.html, "hljs");
            expectIncludes(r.html, "color");
          },
          expect: "css produces hljs-marked output",
        },
        {
          name: "unknown language -> failure + escaped html",
          run: () => {
            const r = highlightCode("a<b", "klingon");
            expect(r.success === false, "expected failure");
            expectIncludes(r.error ?? "", "Unsupported or unknown language");
            expectEqual(r.html, hlEscape("a<b"));
            expectEqual(r.language, "klingon");
          },
          expect: "unknown lang -> success:false, escaped fallback",
        },
        {
          name: "empty code -> failure",
          run: () => {
            const r = highlightCode("   ", "javascript");
            expect(r.success === false, "expected failure");
            expectIncludes(r.error ?? "", "empty");
          },
          expect: "blank input -> success:false",
        },
        {
          name: "escapeHtml full entity set",
          run: () => {
            expectEqual(hlEscape(`<a href="#">`), "&lt;a href=&quot;#&quot;&gt;");
          },
          expect: "& < > \" all escaped",
        },
        {
          name: "wrapHtml builds <pre><code> shell",
          run: () => {
            expectEqual(
              wrapHtml("X", "js"),
              '<pre><code class="hljs language-js">X</code></pre>',
            );
          },
          expect: "pre/code with hljs + language class",
        },
        {
          name: "scopeThemeCss prefixes selectors",
          run: () => {
            const css = "/* c */ .hljs-keyword, .hljs-string { color: red; }";
            const out = scopeThemeCss(css, "md");
            expectEqual(out, "md .hljs-keyword, md .hljs-string { color: red; }");
          },
          expect: "comments stripped, selectors prefixed with scope class",
        },
      ],
    },
  ],
};
