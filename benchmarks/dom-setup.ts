// Provides a DOM environment for Node so browser-only logic can be exercised.
// Imports jsdom once and exposes a whitelist of globals onto globalThis.
// Idempotent: safe to call multiple times; only assigns globals that are missing.
import { JSDOM } from "jsdom";

export interface DomSetup {
  close: () => void;
}

// Globals the converted test cases rely on. jsdom's versions are required for
// these (Node either lacks them or ships a non-interop variant).
const FORCE_GLOBALS = [
  "document",
  "DOMParser",
  "Node",
  "Element",
  "HTMLElement",
  "HTMLImageElement",
  "HTMLCanvasElement",
  "NodeList",
  "Text",
  "Comment",
  "File",
  "Blob",
  "FileReader",
  "Image",
];

let active: DomSetup | null = null;

export function setupDom(): DomSetup {
  if (active) return active;

  const dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", {
    url: "https://localhost/",
    pretendToBeVisual: true,
  });
  const win = dom.window as unknown as Record<string, unknown>;

  for (const key of FORCE_GLOBALS) {
    const value = win[key];
    if (value === undefined) continue;
    try {
      (globalThis as Record<string, unknown>)[key] = value;
    } catch {
      // Read-only global — skip.
    }
  }

  active = {
    close: () => {
      dom.window.close();
      active = null;
    },
  };
  return active;
}
