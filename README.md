# DevToolbox

**The Ultimate Open-Source Developer Productivity Suite** — a collection of **102+ free, browser-based developer utilities** that run **100% inside your browser** (no servers, no uploads, no tracking).

DevToolbox helps you format JSON, convert colors, hash and encrypt text, build CSS, edit Markdown, test regex, manipulate images and PDFs, generate IDs and passwords, decode JWTs, and much more — all without your data ever leaving your computer.

---

## Table of Contents

1. [What is DevToolbox?](#what-is-devtoolbox)
2. [Key Highlights](#key-highlights)
3. [Requirements (Prerequisites)](#requirements-prerequisites)
4. [How to Start the Application](#how-to-start-the-application)
   - [Option A: Run it locally](#option-a-run-it-locally)
   - [Option B: Use the hosted version](#option-b-use-the-hosted-version)
5. [How to Use DevToolbox](#how-to-use-devtoolbox)
   - [The Dashboard](#the-dashboard)
   - [Searching & the Command Palette](#searching--the-command-palette)
   - [Categories](#categories)
   - [Favorites & Recents](#favorites--recents)
   - [Settings](#settings)
   - [Common actions inside a tool](#common-actions-inside-a-tool)
6. [All 102 Features](#all-102-features)
7. [Privacy & Where Your Data Lives](#privacy--where-your-data-lives)
8. [Troubleshooting](#troubleshooting)
9. [Frequently Asked Questions (FAQ)](#frequently-asked-questions-faq)
10. [For Developers (Short Summary)](#for-developers-short-summary)

---

## What is DevToolbox?

DevToolbox is a **web application** (a website that runs in your browser) containing more than **100 small "tools"** that developers use every day. Instead of installing dozens of separate programs or visiting many different websites, you get one clean, fast workspace with everything you need.

Examples of what you can do:

- **Format & fix data** — pretty-print JSON, convert JSON to YAML and back, escape strings, compare documents.
- **Write & preview docs** — live Markdown editor, Markdown ↔ HTML conversion, Mermaid diagrams, syntax highlighting.
- **Design with CSS** — visual generators for box shadows, gradients, flexbox, grid, glassmorphism, and more.
- **Work with color** — palettes, HEX ⇄ RGB ⇄ HSL converters, WCAG contrast checking, Tailwind color matching.
- **Protect & verify** — SHA/MD5 hashes, HMAC signatures, AES encryption, secure passwords, JWT decoding.
- **Generate IDs** — UUID v4, NanoID, ULID, and a GUID validator.
- **Encode & decode** — Base64, URL, HTML entities, Hex, Binary, Morse code, ROT13, Gzip.
- **Test patterns** — interactive regex tester, regex explainer, cheat sheet, and common patterns.
- **Manipulate images & PDFs** — resize, compress, convert, extract EXIF, pull color palettes, merge/split/rotate PDFs, watermark, image-to-PDF.
- **AI & prompt work** — prompt formatter, optimizer, variable injector, token & cost estimator, system prompt builder, RAG chunker.
- **Date & time** — timestamp converter, timezone converter, date differences, countdowns, ISO formatting.
- **GitHub helpers** — README generator, `.gitignore`, licenses, badges, conventional commit messages.
- **Text utilities** — counters, case conversion, sorting, diffing, cleaning, slug generation, and more.

Every tool is **free, open source, and offline-capable** once the page is loaded.

---

## Key Highlights

| Highlight | What it means for you |
|---|---|
| **100% client-side** | All processing happens on *your* device. Nothing is uploaded to a server. |
| **No account needed** | Just open the app and use it. No sign-up, no login. |
| **No ads, no tracking** | No advertisements, analytics scripts, or data collection. |
| **Offline-friendly** | Works without an internet connection after the first load. |
| **Dark & light mode** | Switch themes (or follow your system automatically). |
| **Fast & lightweight** | Each tool loads only when you open it (code-splitting). |
| **Favorites & Recents** | Pin your favourite tools and quickly return to recent ones. |
| **Search everywhere** | Find any tool by name, description, or tag instantly. |
| **Keyboard friendly** | Press `Ctrl + K` (or `Cmd + K`) to open the command palette. |

---

## Requirements (Prerequisites)

To **use** DevToolbox you only need:

- A modern web browser (any recent version of **Chrome, Edge, Firefox, Safari, or Brave**).
- An internet connection **only** for the first page load (or if you run it hosted).

To **install and run it on your own computer** (recommended for development / offline use), you need:

| Requirement | Version | Why |
|---|---|---|
| **Node.js** | **18 or newer** (20+ recommended) | Needed to run the development server and build the app. |
| **npm** | Comes bundled with Node.js | The package manager used to install the app's libraries. |
| A terminal / command prompt | — | To type the commands below. |

> **No API keys, passwords, or accounts are required** to run or use DevToolbox. Everything is local.

To check if Node.js and npm are installed, open your terminal and run:

```bash
node --version
npm --version
```

If you see version numbers (e.g. `v20.11.0`), you are ready.

---

## How to Start the Application

### Option A: Run it locally

Follow these steps in order:

1. **Get the code on your computer**

   Open a terminal and go to the folder where you want to keep the project, then download it:

   ```bash
   git clone https://github.com/your-org/DevToolBox.git
   cd DevToolBox
   ```

   > If you already have the project folder (this one), just open a terminal inside it.

2. **Install the required libraries**

   ```bash
   npm install
   ```

   This downloads all the small packages the app needs into a `node_modules` folder. It may take a minute the first time.

3. **Start the development server**

   ```bash
   npm run dev
   ```

   You will see a message like:

   ```
   VITE v6.x  ready in 500 ms
   ➜  Local:   http://localhost:3000/
   ```

4. **Open the app**

   Open your browser and go to **http://localhost:3000/**

   That's it — DevToolbox is now running on your computer.

5. **Stop the app (when you're done)**

   In the terminal where the app is running, press **`Ctrl + C`**.

### Option B: Use the hosted version

If the application has been published (deployed) somewhere — for example to Google AI Studio, a web server, or Netlify/Vercel — simply open the **provided URL** in any modern browser. No installation is needed.

---

## How to Use DevToolbox

### The Dashboard

When you open the app you land on the **Dashboard**:

- A **search bar** at the top — start typing to filter all tools.
- **Category chips** (e.g. Text, JSON, Color, PDF, Crypto) — click one to see only that category.
- **Favorites** and **Recently Used** sections — quick access to tools you care about.
- A grid of **all tool cards** — each card shows the tool's name, a short description, and its tags.

Click **any tool card** to open it.

### Searching & the Command Palette

There are two ways to search:

1. **On the Dashboard** — use the search box. Search matches tool names, descriptions, and tags (try `json`, `hash`, `base64`, `jwt`).
2. **Anywhere in the app** — press **`Ctrl + K`** (Windows/Linux) or **`Cmd + K`** (Mac) to open the **Command Palette**. Start typing to see matching tools, use the **arrow keys** to move up and down, and press **Enter** to open the selected tool.

### Categories

The sidebar on the left groups all tools into **14 categories**. Click any category to see only the tools in that group. On small screens, use the **menu button** (top-left) to open the sidebar.

### Favorites & Recents

- **Favorites:** Click the **star (★)** icon on any tool card or inside any tool to pin it. Your favourites appear on the Dashboard and on the dedicated **Favorites** page (star icon in the top bar).
- **Recents:** Tools you open are recorded automatically. Your most recent tools appear on the Dashboard and on the **Recents** page (clock icon in the top bar). History is limited to the 20 most recent tools.

### Settings

Open the **Settings** page (gear icon in the top bar) to:

- Choose **Dark mode**, **Light mode**, or **System default**.
- Read the **Privacy Guarantee**.
- **Export** your favorites, recents, and settings as a backup JSON file.
- **Restore** a backup later.
- **Reset all stored data** (clears favorites, history, and preferences).

### Common actions inside a tool

Most tools share the same friendly layout:

- **Input area** — type or paste your content (text, JSON, color, file, etc.).
- **Controls** — options such as toggles, dropdowns, sliders, and buttons (e.g. Encode/Decode, Minify, Generate).
- **Output area** — the result, which usually has a **Copy** button and a **Download** button.
- **Sample Data** — loads an example so you can try the tool instantly.
- **Reset** — clears the tool back to its starting state.

File-based tools (images, PDFs) let you **drag & drop** files or click to choose them.

---

## All 102 Features

The tools below are grouped by category. (Counts are updated automatically as new tools are added.)

### Text Utilities (19)
Word & Character Counter · Case Converter · Remove Duplicate Lines · Sort Lines · Reverse Lines & Characters · Trim Lines · Remove Empty Lines · URL Slug Generator · Lorem Ipsum Generator · Random Text Sampler · Text Diff Checker · Text Comparison Tool · Find & Replace · Shuffle Lines · CSV to Text / Delimited · Text Analyzer & Stats · Text Cleaner & Sanitizer · Sentence Counter · Read Time Estimator

### JSON & Data (10)
JSON Formatter & Beautifier · JSON Validator · JSON Minifier · JSON Diff & Compare · JSON to YAML · YAML to JSON · Interactive JSON Tree Viewer · JSONPath Evaluator · Escape JSON String · Unescape JSON String

### Markdown & Docs (7)
Markdown Live Editor · Markdown to HTML Converter · HTML to Markdown Converter · Mermaid Diagram Previewer · Markdown Table Generator · Markdown Checklist Generator · Code Syntax Highlighter

### CSS & Web UI (10)
CSS Box Shadow Generator · CSS Text Shadow Generator · Border Radius & Fancy Blob Generator · CSS Flexbox Interactive Playground · CSS Grid Layout Generator · CSS Gradient Generator · Glassmorphism UI Generator · Neumorphism Soft UI Generator · CSS Clamp() Calculator · CSS Minifier & Formatter

### Color Tools (6)
Color Palette Generator · HEX ⇄ RGB Converter · HEX ⇄ HSL Converter · WCAG Contrast Checker · Tailwind CSS Color Matcher · Color Picker & Eyedropper

### Image Tools (6)
Image Resizer & Scaler · Image Compressor · Image Format Converter · EXIF Metadata Viewer · Image to Base64 Encoder · Image Color Palette Extractor

### PDF Suite (5)
PDF File Merger · PDF Splitter & Page Extractor · PDF Page Rotator · PDF Watermark Generator · Image to PDF Converter

### Crypto & Security (6)
Hash Generator (SHA-256, SHA-512, MD5) · HMAC Signature Generator · AES Text Encryption & Decryption · Secure Password Generator · Password Strength & Entropy Analyzer · JWT Decoder & Claim Inspector

### UUID & ID Generators (4)
UUID v4 Generator · NanoID Generator · ULID Generator · UUID / GUID Validator

### Encoders & Decoders (9)
Base64 Encoder & Decoder · URL Encoder & Decoder · HTML Entity Encoder & Decoder · Unicode Code Point Inspector · Text ⇄ Binary Converter · Text ⇄ Hex Converter · Morse Code Translator · ROT13 & Caesar Cipher · Gzip & Deflate String Compressor

### Regex Utilities (4)
Interactive Regex Tester & Matches · Regex Pattern Explainer · Regex Cheat Sheet & Quick Reference · Common Regex Pattern Library

### Date & Time (5)
Unix Timestamp Converter · World Timezone Converter · Date Difference Calculator · Live Event Countdown Timer · ISO 8601 Date Formatter

### GitHub & Git (5)
GitHub README.md Generator · .gitignore File Generator · Open Source License Generator · GitHub Shields & Badge Generator · Conventional Commit Message Builder

### AI & Prompt Tools (6)
AI Prompt Formatter & Cleaner · AI Prompt Rule-Based Optimizer · Prompt Template & {{Variable}} Injector · LLM Token & Cost Estimator · AI System Prompt & Persona Builder · RAG Text Chunker & Overlap Visualizer

---

## Privacy & Where Your Data Lives

DevToolbox is designed around privacy:

- **Everything runs in your browser.** When you format JSON, hash text, resize an image, or merge a PDF, the work happens locally on your device.
- **No uploads.** Your inputs are never sent to a remote server.
- **No accounts or tracking.** There are no analytics cookies or third-party trackers.
- **Local storage only.** The only things saved are your own preferences, which are stored in your browser's `localStorage` (on *your* device): your chosen **theme**, your **favorites**, and your **recent tools**. You can clear or export all of this from the **Settings** page.

> One note: AES encryption, hashes, and passwords are computed with standard JavaScript crypto libraries that run locally. For high-security use, always follow best practices and do not rely on a single tool alone.

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `node: command not found` | Install **Node.js** from [nodejs.org](https://nodejs.org), then restart your terminal. |
| `npm install` is slow or fails | Check your internet connection, then run `npm install` again. You can also try `npm install --legacy-peer-deps`. |
| The app doesn't open at `localhost:3000` | The port may be busy. Stop other servers, or press `Ctrl + C` and run `npm run dev` again. |
| The page is blank | Make sure you ran `npm install` first, and that you're opening the URL shown in the terminal (usually `http://localhost:3000/`). |
| I can't find a tool | Use the search box or the `Ctrl + K` command palette and try related words (e.g. `json`, `sha`, `base64`, `password`). |

---

## Frequently Asked Questions (FAQ)

**Is DevToolbox really free?**
Yes. It is open source and free to use.

**Do I need an internet connection?**
Only to load the app for the first time. After that, all tools run locally in your browser.

**Is my data safe?**
Your data never leaves your device. The app performs all processing in the browser.

**Can I use DevToolbox on my phone?**
Yes — the interface is responsive and works on mobile browsers, though some file-heavy tools are best on a desktop.

**How do I keep my favourites when switching browsers/devices?**
Use **Settings → Export Configuration JSON** to download a backup, then **Settings → Restore Backup** on the other browser.

**Can I add my own tools?**
Yes — see `Architecture.md` for a step-by-step guide for developers.

---

## For Developers (Short Summary)

- **Stack:** React 19 · TypeScript · Vite 6 · Tailwind CSS v4 · React Router · Zustand.
- **Run:** `npm install` → `npm run dev` → open `http://localhost:3000/`.
- **Build:** `npm run build` (output goes to `dist/`), preview with `npm run preview`.
- **Typecheck:** `npm run lint` (runs `tsc --noEmit`).
- **Structure:** every tool lives in `src/tools/<category>/<toolId>/` with `logic.ts` (pure logic) and `index.tsx` (UI). Tools are registered in `src/registry/tools.ts` and auto-discovered by the router.

See **[Architecture.md](./Architecture.md)** for the full technical documentation.

---

## License

This project is open source. See the repository for license details.