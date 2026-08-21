import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutGrid,
  Star,
  History,
  FileText,
  Braces,
  FileCode,
  Palette,
  Pipette,
  Image,
  FileType,
  Lock,
  KeyRound,
  Binary,
  Regex,
  Clock,
  GitBranch,
  Sparkles,
} from "lucide-react";
import { categories } from "../../registry/categories";
import { tools } from "../../registry/tools";
import { useFavoritesStore } from "../../store/favoritesStore";
import { useRecentsStore } from "../../store/recentsStore";

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  FileText,
  Braces,
  FileCode,
  Palette,
  Pipette,
  Image,
  FileType,
  Lock,
  KeyRound,
  Binary,
  Regex,
  Clock,
  GitBranch,
  Sparkles,
};

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onCloseMobile }) => {
  const location = useLocation();
  const { favorites } = useFavoritesStore();
  const { recents } = useRecentsStore();

  if (!isOpen) return null;

  return (
    <aside className="w-64 shrink-0 bg-neutral-50/50 dark:bg-neutral-900/50 border-r border-neutral-200 dark:border-neutral-800 flex flex-col h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto p-3 space-y-6 text-sm">
      {/* Primary Navigation */}
      <div className="space-y-1">
        <Link
          to="/"
          onClick={onCloseMobile}
          className={`flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-colors ${
            location.pathname === "/"
              ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold"
              : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-neutral-800/60"
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Dashboard</span>
          <span className="ml-auto text-xs font-mono px-2 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
            {tools.length}
          </span>
        </Link>

        <Link
          to="/favorites"
          onClick={onCloseMobile}
          className={`flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-colors ${
            location.pathname === "/favorites"
              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold"
              : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-neutral-800/60"
          }`}
        >
          <Star className="w-4 h-4 text-amber-500" />
          <span>Favorites</span>
          {favorites.length > 0 && (
            <span className="ml-auto text-xs font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
              {favorites.length}
            </span>
          )}
        </Link>

        <Link
          to="/recents"
          onClick={onCloseMobile}
          className={`flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-colors ${
            location.pathname === "/recents"
              ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 font-semibold"
              : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-neutral-800/60"
          }`}
        >
          <History className="w-4 h-4 text-purple-500" />
          <span>Recents</span>
          {recents.length > 0 && (
            <span className="ml-auto text-xs font-mono px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400">
              {recents.length}
            </span>
          )}
        </Link>
      </div>

      {/* Category Groups */}
      <div className="space-y-1">
        <div className="px-3 text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          Tool Categories
        </div>

        {categories.map((cat) => {
          const IconComp = ICON_MAP[cat.icon] || FileText;
          const count = tools.filter((t) => t.category === cat.id).length;
          const isActive = location.pathname === `/category/${cat.id}`;

          return (
            <Link
              key={cat.id}
              to={`/category/${cat.id}`}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition-colors ${
                isActive
                  ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold"
                  : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-neutral-800/60"
              }`}
            >
              <IconComp className="w-4 h-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
              <span className="truncate min-w-0">{cat.label}</span>
              <span className="ml-auto text-xs font-mono px-2 py-0.5 rounded-full bg-neutral-200/80 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 shrink-0">
                {count}
              </span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
};
