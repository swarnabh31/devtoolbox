import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "light" | "dark" | "system";

interface SettingsState {
  theme: Theme;
  compactMode: boolean;
  autoFormatOnPaste: boolean;
  setTheme: (theme: Theme) => void;
  setCompactMode: (compact: boolean) => void;
  setAutoFormatOnPaste: (autoFormat: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "dark",
      compactMode: false,
      autoFormatOnPaste: true,
      setTheme: (theme) => set({ theme }),
      setCompactMode: (compactMode) => set({ compactMode }),
      setAutoFormatOnPaste: (autoFormatOnPaste) => set({ autoFormatOnPaste }),
    }),
    {
      name: "devtoolbox-settings",
    }
  )
);
