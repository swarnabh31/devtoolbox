import React, { useRef } from "react";
import { Settings, Moon, Sun, Monitor, Download, Upload, Trash2, ShieldCheck } from "lucide-react";
import { useSettingsStore, Theme } from "../store/settingsStore";
import { useFavoritesStore } from "../store/favoritesStore";
import { useRecentsStore } from "../store/recentsStore";
import { downloadFile } from "../utils/download";

export const SettingsPage: React.FC = () => {
  const { theme, setTheme, compactMode, setCompactMode } = useSettingsStore();
  const { favorites, clearFavorites } = useFavoritesStore();
  const { recents, clearRecents } = useRecentsStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportData = () => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      favorites,
      recents,
      settings: { theme, compactMode },
    };
    downloadFile(
      JSON.stringify(data, null, 2),
      `devtoolbox-backup-${new Date().toISOString().split("T")[0]}.json`,
      "application/json"
    );
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.favorites && Array.isArray(json.favorites)) {
          localStorage.setItem(
            "devtoolbox-favorites",
            JSON.stringify({ state: { favorites: json.favorites }, version: 0 })
          );
        }
        if (json.recents && Array.isArray(json.recents)) {
          localStorage.setItem(
            "devtoolbox-recents",
            JSON.stringify({ state: { recents: json.recents }, version: 0 })
          );
        }
        window.location.reload();
      } catch (err) {
        alert("Invalid backup file format");
      }
    };
    reader.readAsText(file);
  };

  const handleClearAllData = () => {
    if (confirm("Are you sure you want to clear all favorites, history, and settings?")) {
      clearFavorites();
      clearRecents();
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-5">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-blue-500" />
          <span>Application Settings</span>
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Customize theme preferences, manage local state, and backup offline configurations.
        </p>
      </div>

      {/* Theme Preference */}
      <div className="bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-neutral-900 dark:text-white">
          Appearance Theme
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: "dark" as Theme, label: "Dark Mode", icon: Moon },
            { id: "light" as Theme, label: "Light Mode", icon: Sun },
            { id: "system" as Theme, label: "System Default", icon: Monitor },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTheme(id)}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border text-xs font-semibold gap-2 transition-all ${
                theme === id
                  ? "bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400"
                  : "bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700/50"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Privacy & Storage */}
      <div className="bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-base">
          <ShieldCheck className="w-5 h-5" />
          <h2>Privacy Guarantee</h2>
        </div>
        <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
          DevToolbox operates strictly client-side inside your web browser. No inputs, pasted tokens, keys, code snippets, or uploaded images/PDFs are sent to external cloud servers.
        </p>
      </div>

      {/* Backup & Restore */}
      <div className="bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-neutral-900 dark:text-white">
          State Backup & Recovery
        </h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Export or restore your saved favorite tools, recent usage history, and app preferences.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            onClick={handleExportData}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Configuration JSON</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold rounded-xl transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Restore Backup</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImportData}
            className="hidden"
          />
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6 space-y-3">
        <h2 className="text-base font-bold text-red-600 dark:text-red-400">
          Danger Zone
        </h2>
        <p className="text-xs text-neutral-600 dark:text-neutral-400">
          Reset all stored application data including pinned favorite utilities and recent tool history.
        </p>

        <button
          onClick={handleClearAllData}
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          <span>Reset All Stored App Data</span>
        </button>
      </div>
    </div>
  );
};
