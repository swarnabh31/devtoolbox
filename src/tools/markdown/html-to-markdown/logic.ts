const BLOCK_TAGS = new Set([
  "p", "div", "section", "article", "header", "footer", "main", "aside", "nav",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "ul", "ol", "li", "blockquote", "pre", "table", "thead", "tbody", "tfoot",
  "tr", "td", "th", "figure", "figcaption", "details", "summary", "form",
  "fieldset", "dl", "dt", "dd", "address", "video", "audio", "canvas", "svg",
]);

function isBlockElement(el: Element): boolean {
  return BLOCK_TAGS.has(el.tagName.toLowerCase());
}

export function collapseSpace(text: string): string {
  return text.replace(/[ \t\r\n]+/g, " ").trim();
}

function renderInline(parent: Node): string {
  let md = "";
  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      md += node.textContent ?? "";
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      if (isBlockElement(el)) continue;
      md += renderInlineElement(el);
    }
  }
  return md;
}

function renderInlineElement(el: Element): string {
  const tag = el.tagName.toLowerCase();
  switch (tag) {
    case "br":
      return "  \n";
    case "strong":
    case "b":
      return `**${renderInline(el)}**`;
    case "em":
    case "i":
      return `*${renderInline(el)}*`;
    case "del":
    case "s":
    case "strike":
      return `~~${renderInline(el)}~~`;
    case "code":
      return "`" + (el.textContent ?? "").trim() + "`";
    case "a": {
      const href = el.getAttribute("href") ?? "";
      const text = collapseSpace(renderInline(el)) || href;
      const title = el.getAttribute("title");
      if (!href) return text;
      return title ? `[${text}](${href} "${title}")` : `[${text}](${href})`;
    }
    case "img": {
      const src = el.getAttribute("src") ?? "";
      const alt = el.getAttribute("alt") ?? "";
      return src ? `![${alt}](${src})` : alt;
    }
    default:
      return renderInline(el);
  }
}

function renderChildrenAsBlocks(el: Element, depth: number): string {
  const parts: string[] = [];
  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = collapseSpace(node.textContent ?? "");
      if (t) parts.push(t);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const child = node as Element;
      if (isBlockElement(child)) {
        const md = renderBlock(child, depth);
        if (md.trim()) parts.push(md);
      } else {
        const md = renderInlineElement(child);
        if (md.trim()) parts.push(md);
      }
    }
  }
  return parts.filter(Boolean).join("\n\n");
}

function renderListItem(li: Element, depth: number): string {
  const parts: string[] = [];
  let inline = "";
  for (const node of Array.from(li.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      inline += node.textContent ?? "";
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      const tag = el.tagName.toLowerCase();
      if (tag === "ul" || tag === "ol") {
        if (inline.trim()) {
          parts.push(collapseSpace(inline));
          inline = "";
        }
        parts.push(renderBlock(el, depth + 1));
      } else if (isBlockElement(el)) {
        if (inline.trim()) {
          parts.push(collapseSpace(inline));
          inline = "";
        }
        const md = renderBlock(el, depth + 1);
        if (md.trim()) parts.push(md);
      } else {
        inline += renderInlineElement(el);
      }
    }
  }
  if (inline.trim()) parts.push(collapseSpace(inline));
  return parts.filter(Boolean).join("\n");
}

function renderBlock(el: Element, depth: number): string {
  const tag = el.tagName.toLowerCase();

  if (/^h[1-6]$/.test(tag)) {
    const level = Number(tag[1]);
    return `${"#".repeat(level)} ${collapseSpace(renderInline(el))}`;
  }
  if (tag === "p") return renderInline(el).replace(/[ \t]+/g, " ").trim();
  if (tag === "hr") return "---";
  if (tag === "br") return "  \n";
  if (tag === "blockquote") {
    const inner = renderChildrenAsBlocks(el, depth);
    return inner
      .split("\n")
      .map((l) => (l.trim() ? `> ${l}` : ">"))
      .join("\n");
  }
  if (tag === "pre") {
    const codeEl = el.querySelector("code");
    const source = codeEl ?? el;
    const lang = codeEl?.className.match(/language-([\w-]+)/)?.[1] ?? "";
    const code = (source.textContent ?? "").replace(/\n$/, "");
    return `\`\`\`${lang}\n${code}\n\`\`\``;
  }
  if (tag === "ul" || tag === "ol") {
    const ordered = tag === "ol";
    const items = Array.from(el.children).filter((c) => c.tagName.toLowerCase() === "li");
    return items
      .map((li, i) => {
        const bullet = ordered ? `${i + 1}.` : "-";
        const content = renderListItem(li, depth);
        return `${"  ".repeat(depth)}${bullet} ${content}`;
      })
      .join("\n");
  }
  if (tag === "table") return renderTable(el);
  if (tag === "li") return renderListItem(el, depth);
  return renderChildrenAsBlocks(el, depth);
}

function renderTable(table: Element): string {
  const rows = Array.from(table.querySelectorAll("tr"));
  const data = rows.map((tr) =>
    Array.from(tr.children)
      .filter((c) => /^t[dh]$/i.test(c.tagName))
      .map((c) => collapseSpace(c.textContent ?? "").replace(/\|/g, "\\|"))
  );
  if (data.length === 0) return "";
  const cols = Math.max(...data.map((r) => r.length), 0);
  const norm = data.map((r) => {
    const cells = [...r];
    while (cells.length < cols) cells.push("");
    return cells;
  });
  const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
  const sep = `| ${Array(cols).fill("---").join(" | ")} |`;
  return [line(norm[0]), sep, ...norm.slice(1).map(line)].join("\n");
}

export function htmlToMarkdown(html: string): string {
  if (!html.trim()) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  const out = renderChildrenAsBlocks(doc.body, 0);
  return out
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export const SAMPLE_HTML = `<article>
  <h1>DevToolbox Launch</h1>
  <p>We are happy to announce the <strong>public release</strong> of <em>DevToolbox</em>.</p>
  <blockquote>
    <p>Every developer needs a great toolbox.</p>
  </blockquote>
  <h2>Roadmap</h2>
  <ul>
    <li>Markdown tools</li>
    <li>CSS generators
      <ul>
        <li>Box shadows</li>
        <li>Gradients</li>
      </ul>
    </li>
    <li>JSON utilities</li>
  </ul>
  <ol>
    <li>Sign up</li>
    <li>Pick a tool</li>
    <li>Ship faster</li>
  </ol>
  <pre><code class="language-js">console.log("hello");</code></pre>
  <table>
    <thead><tr><th>Plan</th><th>Price</th></tr></thead>
    <tbody>
      <tr><td>Free</td><td>$0</td></tr>
      <tr><td>Pro</td><td>$9/mo</td></tr>
    </tbody>
  </table>
  <p>Read more on the <a href="https://example.com/blog" title="DevToolbox Blog">blog</a>.</p>
  <hr>
</article>`;