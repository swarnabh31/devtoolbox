# DevToolbox — Architecture

Technical documentation for the **DevToolbox** developer utility suite: how the application is structured, how it works, and how to extend it.

> **Audience:** developers and contributors. If you are a non-developer, start with **[README.md](./README.md)** instead.

---

## Table of Contents

1. [Overview & Design Principles](#1-overview--design-principles)
2. [Tech Stack](#2-tech-stack)
3. [High-Level Application Flow](#3-high-level-application-flow)
4. [Project Structure](#4-project-structure)
5. [The Tool Registry (Data Model)](#5-the-tool-registry-data-model)
6. [Routing & Code Splitting](#6-routing--code-splitting)
7. [The Tool Component Pattern](#7-the-tool-component-pattern)
8. [Shared UI & Layout](#8-shared-ui--layout)
9. [State Management & Persistence](#9-state-management--persistence)
10. [Utilities & Hooks](#10-utilities--hooks)
11. [Theming](#11-theming)
12. [Build, Config & Deployment](#12-build-config--deployment)
13. [Adding a New Tool (Step-by-Step)](#13-adding-a-new-tool-step-by-step)
14. [Performance Considerations](#14-performance-considerations)
15. [Verification & Quality](#15-verification--quality)
16. [Technical Debt & Known Issues](#16-technical-debt--known-issues)

---

## 1. Overview & Design Principles

DevToolbox is a **single-page application (SPA)** that runs **entirely in the browser**. There is no backend: all computation, file processing, and data storage happens client-side. This is a deliberate architectural choice.

The four governing principles:

1. **Registry-driven** — every tool is *metadata* in a central registry (`src/registry/`). The UI (dashboard, search, categories, command palette) is generated from that registry, so a new tool "just appears" once registered and implemented.
2. **Auto-discovery routing** — the router discovers tool components via Vite's `import.meta.glob` instead of a hardcoded switch map. Adding a component file is enough; no route wiring required.
3. **Separation of logic from presentation** — every tool splits into `logic.ts` (pure, testable functions) and `index.tsx` (the React UI). No business logic inside JSX.
4. **100% client-side privacy** — no uploads, no analytics, no server round-trips. Files are processed with in-browser APIs (Canvas, `pdf-lib`, `crypto-js`, etc.).

---

## 2. Tech Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Language | **TypeScript** | ~5.8 | Type-safe application code |
| Framework | **React** | ^19.0 | UI components |
| Build tool | **Vite** | ^6.2 | Dev server, bundling, code splitting |
| Styling | **Tailwind CSS v4** | ^4.1 | Utility-first styling via `@tailwindcss/vite` plugin |
| Routing | **react-router-dom** | ^7.18 | Client-side routes |
| State | **zustand** | ^5.0 | Global stores with `localStorage` persistence |
| Icons | **lucide-react** | ^0.546 | UI icons |
| Motion | **motion** | ^12 | Animations / transitions |
| Utilities | **clsx** + **tailwind-merge** | ^2 / ^3 | Class composition |

**Domain libraries (loaded lazily, per tool):**

| Library | Used by tools |
|---|---|
| `crypto-js` | hash-generator, hmac-generator, aes-encrypt-decrypt |
| `js-yaml` | json-to-yaml, yaml-to-json |
| `pako` | gzip-compressor, shareable-state URLs |
| `marked` + `highlight.js` | markdown-editor, markdown-to-html, syntax-highlighter |
| `mermaid` | mermaid-preview |
| `pdf-lib` | pdf-merger, pdf-splitter, pdf-rotator, pdf-watermark, image-to-pdf |
| `qrcode` | QR generation |
| `uuid` / `nanoid` | ID generators (plus hand-written ULID/entropy logic) |

> **Note:** `@google/genai`, `dotenv`, and `express` are present in `package.json` but are **not imported anywhere** in the app. They are AI Studio platform scaffolding and can be removed for a standalone deployment.

---

## 3. High-Level Application Flow

```
index.html
   └─ src/main.tsx            (React root + <StrictMode>)
        └─ <App />            (BrowserRouter + AppShell + AppRouter)
             ├─ AppShell      (TopBar, Sidebar, CommandPalette, theme effect)
             └─ AppRouter     (route table + DynamicToolResolver)
                  ├─ /                        → Dashboard
                  ├─ /category/:categoryId    → CategoryPage
                  ├─ /favorites               → FavoritesPage
                  ├─ /recents                 → RecentsPage
                  ├─ /settings                → SettingsPage
                  ├─ /tools/:category/:toolId → DynamicToolResolver (lazy tool)
                  └─ *                        → Dashboard (fallback)
```

1. `main.tsx` mounts `<App />`.
2. `App.tsx` wraps everything in `BrowserRouter`, then renders `AppShell` (the fixed chrome) with `AppRouter` (the page content).
3. `AppRouter` matches the URL. For tool routes it renders `DynamicToolResolver`, which looks up the tool's metadata in the registry and renders its **lazily-loaded** component (`React.lazy` + `Suspense`).
4. `AppShell` applies the theme class on `<html>` and mounts the persistent UI shell.

---

## 4. Project Structure

```
DevToolBox/
├── index.html                     # SPA entry (root div, title)
├── package.json                   # Scripts + dependencies
├── package-lock.json
├── tsconfig.json                  # TS config, "@/*" path alias
├── vite.config.ts                 # Vite + Tailwind plugin, "@" alias, HMR switch
├── metadata.json                  # Google AI Studio deployment metadata
├── .env.example                   # AI Studio env keys (optional, not required locally)
├── public/                        # static assets
├── dist/                          # build output (generated by npm run build)
└── src/
    ├── main.tsx                   # React bootstrap
    ├── App.tsx                    # Router + AppShell composition
    ├── index.css                  # Tailwind v4 entry + global styles
    ├── vite-env.d.ts              # vite/client types (import.meta.glob etc.)
    ├── app/
    │   └── router.tsx             # Route table + DynamicToolResolver
    ├── components/
    │   ├── layout/                # AppShell, TopBar, Sidebar, CommandPalette
    │   └── shared/                # kit.tsx, ToolLayout, CopyButton, FileDropzone
    ├── hooks/
    │   └── useShareableState.ts   # ?state= compressed URL state sharing
    ├── pages/                     # Dashboard, CategoryPage, FavoritesPage,
    │                              # RecentsPage, SettingsPage
    ├── registry/                  # types.ts, categories.ts, tools.ts
    ├── store/                     # settingsStore, favoritesStore, recentsStore
    ├── tools/                     # <category>/<toolId>/ logic.ts + index.tsx
    └── utils/                     # clipboard.ts, download.ts
```

---

## 5. The Tool Registry (Data Model)

All tool and category metadata lives in `src/registry/`. It is the **single source of truth** for the entire UI.

### `src/registry/types.ts`

```ts
export type CategoryId = "text" | "json" | "markdown" | "css" | "color"
  | "image" | "pdf" | "crypto" | "uuid" | "encoder"
  | "regex" | "date" | "github" | "ai";

export interface Category {
  id: CategoryId;
  label: string;      // display name, e.g. "Text Utilities"
  icon: string;       // lucide-react icon name
  color: string;      // tailwind color token
  description: string;
}

export interface ToolMeta {
  id: string;             // unique slug, e.g. "json-formatter"
  name: string;           // display name
  description: string;    // one-liner for cards/search
  category: CategoryId;
  tags: string[];         // search tags
  route: string;          // e.g. "/tools/json/json-formatter"
  keywords?: string[];    // extra search synonyms
  isNew?: boolean;
}
```

### `src/registry/categories.ts`

Exports the **14 categories** (id, label, icon, color, description). Used by the sidebar, dashboard chips, command palette, and category pages.

### `src/registry/tools.ts`

Exports `tools: ToolMeta[]` — the **102 registered tools**. The dashboard/search/command palette filter this array. Tool counts shown in the UI (`{tools.length}+`) are derived from this array at runtime, so they can never drift out of date.

**Important:** a tool must exist in `tools.ts` (registry) **and** have a component at `src/tools/<category>/<toolId>/index.tsx` (filesystem) to be usable. The router handles both cases gracefully ("Tool Not Found" vs "Tool Not Implemented").

---

## 6. Routing & Code Splitting

`src/app/router.tsx` is the heart of tool resolution:

```ts
const toolModules = import.meta.glob("../tools/**/index.tsx");
```

- Vite scans every `index.tsx` under `src/tools/**` at build time and returns a map of **lazy loader functions** (`path → () => import(path)`).
- The router keys them by **folder name** (`match[1]` from `/([^/]+)\/index\.tsx$/`) — which equals the tool's `id`.
- `DynamicToolResolver`:
  1. Reads `toolId` from the URL via `useParams`.
  2. Finds its metadata in `tools` (404 → "Tool Not Found").
  3. Looks up the lazy component (missing → "Tool Not Implemented").
  4. Renders it inside `<Suspense>` with a spinner fallback.

**Benefits:**
- **Zero-wiring:** adding a new tool folder + registry entry is all that's required.
- **Code splitting:** each tool (and heavy libs like `mermaid` / `pdf-lib`) becomes its own chunk loaded only when visited — the initial bundle stays small.

---

## 7. The Tool Component Pattern

Every tool is a folder:

```
src/tools/<category>/<toolId>/
├── logic.ts      # pure functions (no React, no DOM)
└── index.tsx     # default-exported React component (the UI)
```

### `logic.ts` — pure logic

- Exports typed, side-effect-free functions (e.g. `jsonToYaml(input): ConvertResult`).
- Uses an explicit result shape (`{ success, output, error? }` or similar) so the UI can render errors cleanly.
- No `document`, `window`, or React imports — trivially unit-testable.

### `index.tsx` — the UI

- **Must default-export** the component (`export default function JsonFormatter()`).
- Renders inside `<ToolLayout>` (header, favorite star, Sample Data / Reset / Share actions) and composes the shared UI primitives from `kit.tsx`.
- Owns local UI state with `useState`; calls `logic.ts` functions; wires copy/download.

### Example skeleton

```tsx
import { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextInput, TextArea, PrimaryButton, CodeOutput } from "../../../components/shared/kit";
import { jsonToYaml } from "./logic";

export default function JsonToYaml() {
  const [input, setInput] = useState("");
  const result = jsonToYaml(input);
  return (
    <ToolLayout toolId="json-to-yaml" title="JSON to YAML"
                description="..." category="json">
      <TextArea label="JSON" value={input} onChange={setInput} />
      <CodeOutput value={result.output} error={result.error} />
    </ToolLayout>
  );
}
```

---

## 8. Shared UI & Layout

### `src/components/shared/kit.tsx`

A library of ~16 reusable primitives that give every tool a consistent look:

`ControlsBar`, `Pane`, `Field`, `TextInput`, `NumberInput`, `TextArea`, `SelectInput`, `CheckInput`, `ToggleInput`, `SliderInput`, `RadioGroup`, `PrimaryButton`, `SecondaryButton`, `StatCard`, `CodeOutput`.

All primitives follow the same API shape (a `label`, a `value`, an `onChange`) and are pre-styled for light/dark mode.

### `src/components/shared/ToolLayout.tsx`

The wrapper every tool uses. Provides:

- Category badge (links to the category page), title, description.
- **Favorite star** (wired to `favoritesStore`).
- Optional actions: **Sample Data**, **Reset**, **Share URL**, and arbitrary `actions` slots.
- Automatically **records the tool in recents** and sets `document.title`.

### `src/components/shared/CopyButton.tsx` & `FileDropzone.tsx`

- `CopyButton` — copies arbitrary text with visual feedback (uses `utils/clipboard.ts`).
- `FileDropzone` — drag-and-drop / click-to-choose file input used by image & PDF tools (returns `File[]`).

### Layout chrome (`src/components/layout/`)

- `AppShell.tsx` — shell composition + dark-mode class syncing.
- `TopBar.tsx` — logo, search trigger, favorites/recents/settings links.
- `Sidebar.tsx` — category navigation.
- `CommandPalette.tsx` — `Ctrl/Cmd + K` fuzzy search over all tools.

---

## 9. State Management & Persistence

All global state uses **zustand** with the `persist` middleware, so data survives reloads via `localStorage`.

| Store | File | localStorage key | Shape |
|---|---|---|---|
| Settings | `store/settingsStore.ts` | `devtoolbox-settings` | `theme`, `compactMode`, `autoFormatOnPaste` |
| Favorites | `store/favoritesStore.ts` | `devtoolbox-favorites` | `favorites: string[]` (tool IDs) |
| Recents | `store/recentsStore.ts` | `devtoolbox-recents` | `recents: string[]` (tool IDs, max 20) |

Key behaviors:

- **Favorites** default to a few starter tools; `toggleFavorite` / `isFavorite` / `clearFavorites` are provided.
- **Recents** keep the most recent 20 unique tool IDs (most recent first).
- The **Settings** page wires these stores to Export / Restore / Reset actions.

Tool-local state (inputs, options) is **not** global — each component owns it with `useState`. Optional state-sharing across reloads is provided by the `useShareableState` hook (see §10).
---

## 10. Utilities & Hooks

### `src/utils/clipboard.ts` & `src/utils/download.ts`

- `clipboard` — async copy-to-clipboard with error handling and feedback.
- `download` — triggers a client-side file download from a string/blob with a chosen filename.

### `src/hooks/useShareableState.ts`

Lets a tool serialize its state into the URL so users can share a tool with its inputs pre-filled:

```ts
const [state, setState, getShareableUrl] = useShareableState<T>(defaultState);
```

- On load, reads `?state=`, decodes (Base64 → pako inflate → JSON) and merges into `defaultState`.
- `getShareableUrl()` produces a compressed URL for the current state (pako deflate → Base64 → `?state=`).

> **Note:** The hook uses `import pako from "pako"`. `pako` v3 has **no default export**, so if/when this hook is wired into a tool it must be updated to named imports (`import { deflate, inflate } from "pako"`) — see §16.

---

## 11. Theming

- Tailwind CSS v4 is configured via the `@tailwindcss/vite` plugin (`vite.config.ts`); dark mode uses the `dark` class strategy.
- `AppShell.tsx` reads `theme` from `settingsStore` ("light" | "dark" | "system") and toggles the `dark` class on `<html>`. "system" respects `prefers-color-scheme`.
- Components use `dark:` variants throughout (`bg-neutral-950`, `dark:border-neutral-800`, etc.).

---

## 12. Build, Config & Deployment

### Scripts (`package.json`)

| Script | Command | Purpose |
|---|---|---|
| `dev` | `vite --port=3000 --host=0.0.0.0` | Dev server on `http://localhost:3000` |
| `build` | `vite build` | Production build → `dist/` |
| `preview` | `vite preview` | Serve the built app locally |
| `clean` | `rm -rf dist server.js` | Remove build output |
| `lint` | `tsc --noEmit` | Type-check the whole project |

### `vite.config.ts`

- React + Tailwind plugins.
- `@` path alias → project root (mirrored in `tsconfig.json` `paths`).
- `server.hmr` / `server.watch` honor the `DISABLE_HMR` env var (used by Google AI Studio to prevent flicker during agent edits). **Do not modify** this block.

### `tsconfig.json`

- `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `noEmit: true` (Vite handles transpilation).
- `paths: { "@/*": ["./*"] }` matches the Vite alias.

### Deployment

- **Standalone:** `npm run build` produces static files in `dist/` that can be hosted anywhere (Netlify, Vercel, GitHub Pages, nginx). Use `npm run preview` to test the build locally.
- **Google AI Studio:** `metadata.json` declares the app name/description/capabilities; `.env.example` documents `GEMINI_API_KEY` and `APP_URL` (injected by the platform). Neither is required for local development.

---

## 13. Adding a New Tool (Step-by-Step)

Adding a new tool is designed to take ~2 files and one registry line:

1. **Create the logic module**
   `src/tools/<category>/<toolId>/logic.ts` — pure functions + typed result shapes.

2. **Create the UI component**
   `src/tools/<category>/<toolId>/index.tsx` — default-exported component wrapped in `<ToolLayout>` using primitives from `kit.tsx`.

3. **Register the tool**
   Add a `ToolMeta` entry to `src/registry/tools.ts` (id must equal the folder name, plus `name`, `description`, `category`, `tags`, `route`).

4. **Optional — add a category**
   If the category doesn't exist yet, add it to `src/registry/categories.ts` and to the `CategoryId` union in `src/registry/types.ts`.

5. **Verify**
   Run `npm run lint` (type-check) and `npm run build`, then open `/tools/<category>/<toolId>` in the browser.

No router edits, no page edits, and no manual import wiring are needed — the router auto-discovers the component and all listings (dashboard, search, palette, category pages) read from the registry.

---

## 14. Performance Considerations

- **Route-level code splitting** via `React.lazy` + `import.meta.glob`: the main bundle is small; heavy libraries (`mermaid`, `pdf-lib`) live in their own chunks pulled only when a related tool is opened.
- **Local processing** means no network latency for data operations; large files (images/PDFs) are handled with browser-native APIs and `pdf-lib`.
- **Registry-driven listings** filter an in-memory array (102 items) — no virtualization needed at this scale; search and palette run client-side.
- **Recents cap** at 20 entries keeps `localStorage` small.

---

## 15. Verification & Quality

Run these before committing changes:

```bash
npm run lint      # TypeScript type-check (tsc --noEmit) — must pass with no output
npm run build     # Production build — must end with "✓ built in ...s"
```

Manual smoke checks:

- Dashboard loads with all 102 tools and no missing cards.
- `/tools/<category>/<toolId>` renders (not "Tool Not Implemented").
- Favorites star, Recents, and theme toggle persist across reloads.
- Heavy tools (PDF merger, Mermaid preview) open their lazy chunk without errors.

---

## 16. Technical Debt & Known Issues

1. **`useShareableState.ts` uses `import pako from "pako"`.** pako v3 removed the default export; TypeScript passes only because the module is currently unimported, but bundling it would fail (same class of bug as the `gzip-compressor` / `js-yaml` default-import issues already fixed). Fix: switch to `import { deflate, inflate } from "pako"` when wiring it up.
2. **Unused AI Studio scaffolding.** `@google/genai`, `dotenv`, `express` are in `package.json` but unused. Remove if you want a lean standalone deployment.
3. **`clean` script is POSIX-only** (`rm -rf`); on Windows it fails. Use `Remove-Item -Recurse -Force dist` in PowerShell or `rimraf`.
4. **Registry drift risk.** A tool can exist in `tools.ts` without a component (shows "Tool Not Implemented") or a component without registry entry (unreachable). Both are handled gracefully but are worth a CI check (compare folder names vs registry ids).
5. **Vite chunk-size warnings.** `mermaid` and `pdf-lib` produce chunks > 500 kB; acceptable given lazy loading, but `manualChunks` could group vendor code if bundle size becomes a concern.
6. **`document.title` and recents** are set in `ToolLayout` via `useEffect`; StrictMode double-invokes effects in dev, which is harmless here (idempotent `addRecent`).