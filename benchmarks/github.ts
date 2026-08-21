import type { Suite } from "./core";
import {
  expect,
  expectEqual,
  expectIncludes,
  expectNotIncludes,
} from "./helpers";

import { buildCommitMessage } from "../src/tools/github/commit-message-generator/logic";
import {
  buildGitignore,
  countLines as countIgnoreLines,
  GITIGNORE_OPTIONS,
} from "../src/tools/github/gitignore-generator/logic";
import { buildLicense } from "../src/tools/github/license-generator/logic";
import {
  buildShieldUrl,
  buildMarkdown,
  type BadgeOptions,
} from "../src/tools/github/markdown-badge-generator/logic";
import {
  buildReadme,
  type ReadmeOptions,
} from "../src/tools/github/readme-generator/logic";

function badge(over: Partial<BadgeOptions> = {}): BadgeOptions {
  return {
    label: "Build",
    message: "OK",
    color: "green",
    customColor: "",
    style: "flat",
    icon: "",
    ...over,
  };
}

function readme(over: Partial<ReadmeOptions> = {}): ReadmeOptions {
  return {
    projectName: "Cool",
    tagline: "does things",
    features: "",
    installSteps: "",
    usage: "",
    license: "none",
    liveDemo: "",
    twitterHandle: "",
    badges: { build: false, npm: false, license: false, docs: false, twitter: false },
    ...over,
  };
}

export const suite: Suite = {
  category: "github",
  categoryLabel: "GitHub",
  tools: [
    {
      id: "commit-message-generator",
      name: "Commit Message Generator",
      cases: [
        {
          name: "basic: type: subject, no scope/body/breaking",
          expect: "type: subject, no warnings",
          run: () => {
            const res = buildCommitMessage({
              type: "feat",
              scope: "",
              subject: "add dark mode",
              body: "",
              breaking: false,
              footer: "",
            });
            expectEqual(res.message, "feat: add dark mode");
            expectEqual(res.warnings.length, 0);
          },
        },
        {
          name: "scope + multi-line body, valid scope no warning",
          expect: "(scope): subject + body block",
          run: () => {
            const res = buildCommitMessage({
              type: "fix",
              scope: "auth",
              subject: "session token refresh",
              body: "\nFixes #12\n",
              breaking: false,
              footer: "",
            });
            expectEqual(res.message, "fix(auth): session token refresh\n\nFixes #12");
            expectEqual(res.warnings.length, 0);
          },
        },
        {
          name: "blank type defaults to feat",
          expect: "empty type -> feat",
          run: () => {
            const res = buildCommitMessage({
              type: "   ",
              scope: "",
              subject: "x",
              body: "",
              breaking: false,
              footer: "",
            });
            expect(res.message.startsWith("feat: "), `got: "${res.message}"`);
          },
        },
        {
          name: "empty subject -> required warning + bare header",
          expect: "subject-required warning",
          run: () => {
            const res = buildCommitMessage({
              type: "feat",
              scope: "",
              subject: "   ",
              body: "",
              breaking: false,
              footer: "",
            });
            expectEqual(res.message, "feat: ");
            expectEqual(res.warnings.length, 1);
            expectIncludes(res.warnings[0], "Subject is required");
          },
        },
        {
          name: "long subject (>50) -> length warning",
          expect: "length warning for >50 chars",
          run: () => {
            const subject = "a".repeat(55);
            const res = buildCommitMessage({
              type: "feat",
              scope: "",
              subject,
              body: "",
              breaking: false,
              footer: "",
            });
            expect(res.warnings.length >= 1, "expected a length warning");
            expectIncludes(res.warnings[0], "characters");
          },
        },
        {
          name: "invalid scope (uppercase) -> scope warning",
          expect: "scope-pattern warning",
          run: () => {
            const res = buildCommitMessage({
              type: "feat",
              scope: "Auth",
              subject: "x",
              body: "",
              breaking: false,
              footer: "",
            });
            expectEqual(res.warnings.length, 1);
            expectIncludes(res.warnings[0], "Scope");
          },
        },
        {
          name: "breaking + footer -> BREAKING CHANGE footer",
          expect: "bang header + explicit footer",
          run: () => {
            const res = buildCommitMessage({
              type: "feat",
              scope: "",
              subject: "rewrite api",
              body: "",
              breaking: true,
              footer: "response shape changed",
            });
            expectEqual(
              res.message,
              "feat!: rewrite api\n\nBREAKING CHANGE: response shape changed",
            );
            expectEqual(res.warnings.length, 0);
          },
        },
        {
          name: "breaking without footer -> placeholder + warning",
          expect: "placeholder footer + warning",
          run: () => {
            const res = buildCommitMessage({
              type: "feat",
              scope: "",
              subject: "rewrite api",
              body: "",
              breaking: true,
              footer: "  ",
            });
            expectIncludes(res.message, "BREAKING CHANGE: <describe the breaking change>");
            expect(res.warnings.length === 1, "expected one warning");
            expectIncludes(res.warnings[0], "Breaking change");
          },
        },
      ],
    },
    {
      id: "gitignore-generator",
      name: "Gitignore Generator",
      cases: [
        {
          name: "single stack (node) -> labeled section + key entries",
          expect: "header + node_modules + .env",
          run: () => {
            const out = buildGitignore(["node"]);
            expectIncludes(out, "# --- Node.js ---");
            expectIncludes(out, "node_modules/");
            expectIncludes(out, ".env");
            expect(out.endsWith("\n"), "output should end with newline");
          },
        },
        {
          name: "two stacks keep fixed option order, not selection order",
          expect: "sections ordered by GITIGNORE_OPTIONS",
          run: () => {
            const out = buildGitignore(["python", "node"]);
            const iNode = out.indexOf("# --- Node.js ---");
            const iPy = out.indexOf("# --- Python ---");
            expect(iNode !== -1, "expected a Node section");
            expect(iPy !== -1, "expected a Python section");
            expect(iNode < iPy, "option order should place Node before Python");
            expectIncludes(out, "__pycache__/");
            expectIncludes(out, "node_modules/");
          },
        },
        {
          name: "empty or unknown selection -> empty string",
          expect: "no usable stacks -> \"\"",
          run: () => {
            expectEqual(buildGitignore([]), "");
            expectEqual(buildGitignore(["nope"]), "");
          },
        },
        {
          name: "all 15 stacks present and unique in the catalog",
          expect: "complete, de-duplicated option ids",
          run: () => {
            expectEqual(GITIGNORE_OPTIONS.length, 15);
            const ids = GITIGNORE_OPTIONS.map((o) => o.id);
            expect(new Set(ids).size === ids.length, "ids must be unique");
          },
        },
        {
          name: "countLines: empty -> 0, node stack -> many lines",
          expect: "line counter respects blank/stack size",
          run: () => {
            expectEqual(countIgnoreLines(""), 0);
            expect(countIgnoreLines(buildGitignore(["node"])) > 10, "node stack should exceed 10 lines");
          },
        },
      ],
    },
    {
      id: "license-generator",
      name: "License Generator",
      cases: [
        {
          name: "MIT embeds year + holder, non-empty summary",
          expect: "template interpolation + summary",
          run: () => {
            const res = buildLicense("MIT", "2026", "Ada Lovelace");
            expectIncludes(res.text, "2026");
            expectIncludes(res.text, "Ada Lovelace");
            expect(typeof res.summary === "string" && res.summary.length > 0, "summary should be a non-empty string");
          },
        },
        {
          name: "unknown id falls back to MIT text",
          expect: "default case == MIT",
          run: () => {
            const fallback = buildLicense("NOPE", "2025", "X").text;
            const mit = buildLicense("MIT", "2025", "X").text;
            expectEqual(fallback, mit);
          },
        },
        {
          name: "blank year defaults to current year",
          expect: "year fallback via new Date()",
          run: () => {
            const yr = String(new Date().getFullYear());
            expectIncludes(buildLicense("MIT", "", "X").text, yr);
          },
        },
        {
          name: "blank holder defaults to \"Your Name\"",
          expect: "name fallback applied to template",
          run: () => {
            expectIncludes(buildLicense("MIT", "2026", "   ").text, "Your Name");
          },
        },
        {
          name: "GPL-3.0 text differs from MIT text",
          expect: "distinct licenses -> distinct bodies",
          run: () => {
            const gpl = buildLicense("GPL-3.0", "2026", "X").text;
            const mit = buildLicense("MIT", "2026", "X").text;
            expect(gpl !== mit, "GPL and MIT must not be identical");
            expect(gpl.length > mit.length, "GPL body should be longer than MIT");
          },
        },
        {
          name: "MIT and GPL-3.0 summaries differ",
          expect: "per-license summary strings",
          run: () => {
            const mit = buildLicense("MIT", "2026", "X").summary;
            const gpl = buildLicense("GPL-3.0", "2026", "X").summary;
            expect(mit !== gpl, "summaries should differ between licenses");
          },
        },
      ],
    },
    {
      id: "markdown-badge-generator",
      name: "Markdown Badge Generator",
      cases: [
        {
          name: "flat style, no icon -> bare badge URL",
          expect: "label-message-color, no query",
          run: () => {
            expectEqual(
              buildShieldUrl(badge()),
              "https://img.shields.io/badge/Build-OK-green",
            );
          },
        },
        {
          name: "custom color overrides preset",
          expect: "customColor wins over color",
          run: () => {
            const url = buildShieldUrl(badge({ color: "blue", customColor: "ff0000" }));
            expect(url.endsWith("-ff0000"), `expected custom color, got: ${url}`);
            expectNotIncludes(url, "-blue");
          },
        },
        {
          name: "both colors blank -> default blue",
          expect: "color fallback to blue",
          run: () => {
            expectEqual(
              buildShieldUrl(badge({ color: "", customColor: "" })),
              "https://img.shields.io/badge/Build-OK-blue",
            );
          },
        },
        {
          name: "special char in label is percent-encoded",
          expect: "encodeURIComponent on label",
          run: () => {
            const url = buildShieldUrl(badge({ label: "C++" }));
            expectIncludes(url, "C%2B%2B");
            expectNotIncludes(url, "C++");
          },
        },
        {
          name: "style + icon -> query params appended in order",
          expect: "style first, then logo",
          run: () => {
            expectEqual(
              buildShieldUrl(badge({ label: "L", message: "M", style: "for-the-badge", icon: "github" })),
              "https://img.shields.io/badge/L-M-green?style=for-the-badge&logo=github",
            );
          },
        },
        {
          name: "blank label/message -> defaults",
          expect: "label/message fallbacks",
          run: () => {
            expectEqual(
              buildShieldUrl(badge({ label: "", message: "" })),
              "https://img.shields.io/badge/label-message-green",
            );
          },
        },
        {
          name: "buildMarkdown wraps url in ![alt](url)",
          expect: "![label](shield-url)",
          run: () => {
            expectEqual(
              buildMarkdown(badge()),
              "![Build](https://img.shields.io/badge/Build-OK-green)",
            );
          },
        },
      ],
    },
    {
      id: "readme-generator",
      name: "Readme Generator",
      cases: [
        {
          name: "minimal: heading, toc, unlicensed, no feature sections",
          expect: "title + toc + license only",
          run: () => {
            const out = buildReadme(readme());
            expectIncludes(out, "# Cool");
            expectIncludes(out, "## Table of Contents");
            expectIncludes(out, "- [License](#license)");
            expectIncludes(out, "This project is unlicensed.");
            expectNotIncludes(out, "## Features");
            expectNotIncludes(out, "## Installation");
          },
        },
        {
          name: "blank name + tagline -> defaults",
          expect: "my-project + auto tagline",
          run: () => {
            const out = buildReadme(readme({ projectName: "   ", tagline: "  " }));
            expectIncludes(out, "# my-project");
            expectIncludes(out, "my-project — a developer utility.");
          },
        },
        {
          name: "build + license badges render with correct urls",
          expect: "shield badges for build & license",
          run: () => {
            const out = buildReadme(
              readme({
                license: "MIT",
                badges: { build: true, npm: false, license: true, docs: false, twitter: false },
              }),
            );
            expectIncludes(out, "![build](https://img.shields.io/badge/build-passing-brightgreen)");
            expectIncludes(out, "![license](https://img.shields.io/badge/license-MIT-green)");
          },
        },
        {
          name: "license=none suppresses the license badge",
          expect: "no license badge when unlicensed",
          run: () => {
            const out = buildReadme(
              readme({
                license: "none",
                badges: { build: false, npm: false, license: true, docs: false, twitter: false },
              }),
            );
            expectNotIncludes(out, "shields.io/badge/license-");
            expectIncludes(out, "This project is unlicensed.");
          },
        },
        {
          name: "features block -> bullets + toc entry",
          expect: "## Features with `- item` rows",
          run: () => {
            const out = buildReadme(readme({ features: "Fast\nReliable" }));
            expectIncludes(out, "- [Features](#features)");
            expectIncludes(out, "## Features");
            expectIncludes(out, "- Fast");
            expectIncludes(out, "- Reliable");
          },
        },
        {
          name: "install steps -> bash fence block",
          expect: "```bash fenced install commands",
          run: () => {
            const out = buildReadme(readme({ installSteps: "npm i\nnpm run dev" }));
            expectIncludes(out, "- [Installation](#installation)");
            expectIncludes(out, "```bash");
            expectIncludes(out, "npm i\nnpm run dev");
          },
        },
        {
          name: "live demo -> link + toc entry",
          expect: "## Live Demo visit link",
          run: () => {
            const out = buildReadme(readme({ liveDemo: "https://x.dev" }));
            expectIncludes(out, "- [Live Demo](#live-demo)");
            expectIncludes(out, "## Live Demo");
            expectIncludes(out, "Visit [https://x.dev](https://x.dev)");
          },
        },
        {
          name: "twitter badge only when enabled + handle set",
          expect: "social twitter follow badge",
          run: () => {
            const enabled = buildReadme(
              readme({
                twitterHandle: "octo",
                badges: { build: false, npm: false, license: false, docs: false, twitter: true },
              }),
            );
            expectIncludes(enabled, "![twitter](https://img.shields.io/twitter/follow/octo?style=social)");

            const disabled = buildReadme(
              readme({
                twitterHandle: "octo",
                badges: { build: false, npm: false, license: false, docs: false, twitter: false },
              }),
            );
            expectNotIncludes(disabled, "twitter/follow/");
          },
        },
      ],
    },
  ],
};
