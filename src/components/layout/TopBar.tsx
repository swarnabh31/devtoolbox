import React from "react";
import { Search, Sun, Moon, Wrench, Menu, Star, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { useSettingsStore } from "../../store/settingsStore";
import { useFavoritesStore } from "../../store/favoritesStore";
import { tools } from "../../registry/tools";

interface TopBarProps {
  onOpenSearch: () => void;
  onToggleSidebar: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenSearch, onToggleSidebar }) => {
  const { theme, setTheme } = useSettingsStore();
  const { favorites } = useFavoritesStore();

  const toggleTheme = () => {
    if (theme === "dark") setTheme("light");
    else setTheme("dark");
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 px-4 sm:px-6 flex items-center justify-between">
      {/* Left: Mobile Menu + Logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle Navigation Sidebar"
          className="p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-xl shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-lg text-neutral-900 dark:text-white tracking-tight flex items-center gap-1.5">
              DevToolbox
<span className="text-[10px] font-mono px-1.5 py-0.2 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold border border-blue-500/20">
                  {tools.length}+
                </span>
            </span>
          </div>
        </Link>
      </div>

      {/* Center: Command Palette Trigger Button */}
      <button
        onClick={onOpenSearch}
        className="hidden md:flex items-center gap-3 px-4 py-2 bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800/80 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 rounded-xl border border-neutral-200/80 dark:border-neutral-700/60 w-72 lg:w-96 text-xs transition-all shadow-xs"
      >
        <Search className="w-4 h-4 text-neutral-400" />
        <span className="flex-1 text-left truncate">Search {tools.length}+ developer tools...</span>
        <kbd className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-md text-neutral-500 shadow-xs">
          Ctrl K
        </kbd>
      </button>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        {/* Mobile search button */}
        <button
          onClick={onOpenSearch}
          aria-label="Search tools"
          className="md:hidden p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Favorites Link */}
        <Link
          to="/favorites"
          aria-label="View favorite tools"
          className="relative p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <Star className="w-5 h-5" />
          {favorites.length > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
          )}
        </Link>

        {/* Settings Link */}
        <Link
          to="/settings"
          aria-label="Open settings"
          className="p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <Settings className="w-5 h-5" />
        </Link>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle light or dark theme"
          className="p-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          {theme === "dark" ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
};
