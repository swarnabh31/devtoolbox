export interface ReadmeBadges {
  build: boolean;
  npm: boolean;
  license: boolean;
  docs: boolean;
  twitter: boolean;
}

export interface ReadmeOptions {
  projectName: string;
  tagline: string;
  features: string;
  installSteps: string;
  usage: string;
  license: string;
  liveDemo: string;
  twitterHandle: string;
  badges: ReadmeBadges;
}

export const LICENSE_OPTIONS = [
  { value: "MIT", label: "MIT" },
  { value: "Apache-2.0", label: "Apache 2.0" },
  { value: "GPL-3.0", label: "GPL-3.0" },
  { value: "BSD-3-Clause", label: "BSD-3-Clause" },
  { value: "ISC", label: "ISC" },
  { value: "MPL-2.0", label: "MPL-2.0" },
  { value: "Unlicense", label: "Unlicense" },
  { value: "none", label: "None" },
];

function shield(label: string, message: string, color: string): string {
  const url = `https://img.shields.io/badge/${label.replace(/ /g, "_")}-${message.replace(
    / /g,
    "_"
  )}-${color}`;
  return `![${label}](${url})`;
}

function linesFromBlock(block: string): string[] {
  return block
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

export function buildReadme(opts: ReadmeOptions): string {
  const name = opts.projectName.trim() || "my-project";
  const features = linesFromBlock(opts.features);
  const installs = linesFromBlock(opts.installSteps);
  const usageLines = linesFromBlock(opts.usage);

  const badges: string[] = [];
  if (opts.badges.build) badges.push(shield("build", "passing", "brightgreen"));
  if (opts.badges.npm) badges.push(shield("npm", "v1.0.0", "blue"));
  if (opts.badges.license && opts.license !== "none") {
    badges.push(shield("license", opts.license, "green"));
  }
  if (opts.badges.docs) badges.push(shield("docs", "passing", "important"));
  if (opts.badges.twitter && opts.twitterHandle.trim()) {
    badges.push(
      `![twitter](https://img.shields.io/twitter/follow/${encodeURIComponent(
        opts.twitterHandle.trim()
      )}?style=social)`
    );
  }

  const tocItems = [
    features.length ? "- [Features](#features)" : null,
    installs.length ? "- [Installation](#installation)" : null,
    usageLines.length ? "- [Usage](#usage)" : null,
    opts.liveDemo.trim() ? "- [Live Demo](#live-demo)" : null,
    "- [License](#license)",
  ].filter(Boolean) as string[];

  const sections: string[] = [
    `# ${name}`,
    "",
    badges.length ? badges.join(" ") : "",
    "",
    opts.tagline.trim() || `${name} — a developer utility.`,
    "",
    "## Table of Contents",
    ...tocItems,
    "",
  ];

  if (features.length) {
    sections.push("## Features", "", features.map((f) => `- ${f}`).join("\n"), "");
  }

  if (installs.length) {
    sections.push("## Installation", "", "```bash", installs.join("\n"), "```", "");
  }

  if (usageLines.length) {
    sections.push("## Usage", "", "```", usageLines.join("\n"), "```", "");
  }

  if (opts.liveDemo.trim()) {
    sections.push("## Live Demo", "", `Visit [${opts.liveDemo.trim()}](${opts.liveDemo.trim()})`, "");
  }

  const licenseLine =
    opts.license === "none" ? "This project is unlicensed." : `This project is licensed under the ${opts.license} License.`;
  sections.push("## License", "", licenseLine, "");

  const collapsed: string[] = [];
  for (const line of sections) {
    if (line === "" && collapsed[collapsed.length - 1] === "") continue;
    collapsed.push(line);
  }
  return collapsed.join("\n").trim() + "\n";
}

export function countLines(text: string): number {
  return text ? text.split("\n").length : 0;
}