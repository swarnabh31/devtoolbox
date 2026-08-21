import React, { useEffect } from "react";
import { Star, RefreshCw, Sparkles, Share2, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useFavoritesStore } from "../../store/favoritesStore";
import { useRecentsStore } from "../../store/recentsStore";
import { categories } from "../../registry/categories";

interface ToolLayoutProps {
  toolId: string;
  title: string;
  description: string;
  category: string;
  children: React.ReactNode;
  onReset?: () => void;
  onLoadExample?: () => void;
  onShare?: () => void;
  actions?: React.ReactNode;
}

export const ToolLayout: React.FC<ToolLayoutProps> = ({
  toolId,
  title,
  description,
  category,
  children,
  onReset,
  onLoadExample,
  onShare,
  actions,
}) => {
  const { isFavorite, toggleFavorite } = useFavoritesStore();
  const { addRecent } = useRecentsStore();
  const favorite = isFavorite(toolId);

  const categoryMeta = categories.find((c) => c.id === category);

  useEffect(() => {
    addRecent(toolId);
    document.title = `${title} — DevToolbox`;
  }, [toolId, title, addRecent]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link
              to={`/category/${category}`}
              className="inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 transition-colors"
            >
              {categoryMeta?.label || category}
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
              {title}
            </h1>
            <button
              onClick={() => toggleFavorite(toolId)}
              aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
              className={`p-1.5 rounded-lg border transition-all duration-150 ${
                favorite
                  ? "bg-amber-500/10 text-amber-500 border-amber-500/30"
                  : "bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-400 border-neutral-200 dark:border-neutral-700"
              }`}
            >
              <Star className={`w-4 h-4 ${favorite ? "fill-amber-500 text-amber-500" : ""}`} />
            </button>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-3xl">
            {description}
          </p>
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap items-center gap-2">
          {onLoadExample && (
            <button
              onClick={onLoadExample}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Sample Data</span>
            </button>
          )}

          {onReset && (
            <button
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}

          {onShare && (
            <button
              onClick={onShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/20 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share URL</span>
            </button>
          )}

          {actions}
        </div>
      </div>

      {/* Main Tool Body */}
      <div className="min-h-[400px]">{children}</div>
    </div>
  );
};
