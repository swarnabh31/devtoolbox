import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, SelectInput, PrimaryButton, CodeOutput, Field, Pane } from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { highlightCode, wrapHtml, scopeThemeCss, SAMPLE_CODE } from "./logic";
import githubDarkCss from "highlight.js/styles/github-dark.css?inline";
import githubCss from "highlight.js/styles/github.css?inline";
import atomOneDarkCss from "highlight.js/styles/atom-one-dark.css?inline";
import vs2015Css from "highlight.js/styles/vs2015.css?inline";
import monokaiCss from "highlight.js/styles/monokai.css?inline";
import tokyoNightCss from "highlight.js/styles/tokyo-night-dark.css?inline";
import xcodeCss from "highlight.js/styles/xcode.css?inline";
import { Wand2 } from "lucide-react";

const THEMES: Record<string, string> = {
  "github-dark": githubDarkCss,
  github: githubCss,
  "atom-one-dark": atomOneDarkCss,
  vs2015: vs2015Css,
  monokai: monokaiCss,
  "tokyo-night": tokyoNightCss,
  "xcode-light": xcodeCss,
};

const SCOPE_CLASS = "hljs-theme-scope";

const LANGUAGES = [
  { value: "auto", label: "Auto-detect" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "json", label: "JSON" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "bash", label: "Bash" },
  { value: "markdown", label: "Markdown" },
  { value: "yaml", label: "YAML" },
  { value: "java", label: "Java" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "sql", label: "SQL" },
];

export default function SyntaxHighlighterTool() {
  const [code, setCode] = useState(SAMPLE_CODE);
  const [language, setLanguage] = useState("auto");
  const [theme, setTheme] = useState("github-dark");
  const [highlighted, setHighlighted] = useState(() => highlightCode(SAMPLE_CODE, "auto"));

  const scopedCss = useMemo(() => scopeThemeCss(THEMES[theme] ?? THEMES["github-dark"], `.${SCOPE_CLASS}`), [theme]);
  const wrapperHtml = highlighted.success
    ? wrapHtml(highlighted.html, highlighted.language)
    : highlighted.html;

  const handleHighlight = () => {
    setHighlighted(highlightCode(code, language));
  };

  return (
    <ToolLayout
      toolId="syntax-highlighter"
      title="Code Syntax Highlighter"
      description="Highlight code snippets with syntax themes for blogs and docs."
      category="markdown"
      onReset={() => {
        setCode("");
        setHighlighted(highlightCode("", "auto"));
      }}
      onLoadExample={() => {
        setCode(SAMPLE_CODE);
        setHighlighted(highlightCode(SAMPLE_CODE, "auto"));
      }}
    >
      <style>{scopedCss}</style>

      <div className="space-y-4">
        <Pane title="Settings">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Language">
              <SelectInput value={language} onChange={setLanguage} options={LANGUAGES} />
            </Field>
            <Field label="Theme">
              <SelectInput
                value={theme}
                onChange={setTheme}
                options={[
                  { value: "github-dark", label: "GitHub Dark" },
                  { value: "github", label: "GitHub Light" },
                  { value: "atom-one-dark", label: "Atom One Dark" },
                  { value: "vs2015", label: "VS2015" },
                  { value: "monokai", label: "Monokai" },
                  { value: "tokyo-night", label: "Tokyo Night" },
                  { value: "xcode-light", label: "Xcode Light" },
                ]}
              />
            </Field>
          </div>
          <PrimaryButton onClick={handleHighlight} disabled={!code.trim()}>
            <Wand2 className="w-3.5 h-3.5" />
            Highlight Code
          </PrimaryButton>
          {highlighted.error && <p className="text-[11px] font-mono text-red-500">{highlighted.error}</p>}
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              Code Input
            </label>
            <TextArea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={18}
              placeholder="Paste code to highlight..."
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                Highlighted Preview
              </label>
              <CopyButton value={wrapperHtml} label="Copy as HTML" />
            </div>
            <div className={`${SCOPE_CLASS} bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl min-h-[380px] overflow-auto [&_pre]:p-4 [&_pre]:m-0 [&_pre]:text-[13px] [&_pre]:font-mono [&_pre]:overflow-x-auto`}>
              {highlighted.success ? (
                <div dangerouslySetInnerHTML={{ __html: wrapperHtml }} />
              ) : (
                <p className="p-4 text-xs text-neutral-400">Enter code and click Highlight.</p>
              )}
            </div>
          </div>
        </div>

        <CodeOutput
          value={wrapperHtml}
          filename="highlighted.html"
          label="Raw HTML (copy into a blog or docs)"
          emptyPlaceholder="Highlight some code to see the HTML string."
        />
      </div>
    </ToolLayout>
  );
}