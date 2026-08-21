import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Star,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Globe2,
} from "lucide-react";
import { tools } from "../registry/tools";
import { categories } from "../registry/categories";
import { useFavoritesStore } from "../store/favoritesStore";
import { useRecentsStore } from "../store/recentsStore";

export const Dashboard: React.FC = () => {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { isFavorite, toggleFavorite, favorites } = useFavoritesStore();
  const { recents } = useRecentsStore();

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const matchesCategory = selectedCategory ? tool.category === selectedCategory : true;
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.tags.some((t) => t.toLowerCase().includes(q)) ||
        tool.keywords?.some((k) => k.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  const favoriteTools = useMemo(
    () => tools.filter((t) => favorites.includes(t.id)),
    [favorites]
  );

  const recentTools = useMemo(
    () => recents.map((id) => tools.find((t) => t.id === id)).filter(Boolean),
    [recents]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 sm:p-10 text-white shadow-xl shadow-indigo-500/10">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-medium border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{tools.length}+ Browser Utilities — 100% Offline & Private</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            The Ultimate Developer Productivity Suite
          </h1>

          <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
            Format JSON, process images, generate hashes, edit Markdown, analyze regex, conversion tools, and AI prompts. Everything executes client-side without data leaving your browser.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-6 text-xs text-blue-100 font-medium">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>Zero tracking or ads</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-300" />
              <span>Instant client execution</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Globe2 className="w-4 h-4 text-cyan-300" />
              <span>Full offline PWA support</span>
            </div>
          </div>
        </div>

        <div className="absolute -right-10 -bottom-10 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Main Search & Category Filter */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by tool name, format, or tag (e.g. 'json', 'hash', 'jwt', 'base64')..."
              className="w-full pl-12 pr-4 py-3.5 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
            />
          </div>
        </div>

        {/* Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors border ${
              selectedCategory === null
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700"
            }`}
          >
            All Tools ({tools.length})
          </button>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const count = tools.filter((t) => t.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors border ${
                  isSelected
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700"
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Favorites Section (if any) */}
      {!search && !selectedCategory && favoriteTools.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              <span>Favorite Utilities</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favoriteTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </div>
      )}

      {/* Recents Section (if any) */}
      {!search && !selectedCategory && recentTools.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
              Recently Used
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentTools.slice(0, 4).map((tool) => tool && (
              <ToolCard key={tool.id} tool={tool} compact />
            ))}
          </div>
        </div>
      )}

      {/* Main Tool Catalog Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
            {selectedCategory
              ? categories.find((c) => c.id === selectedCategory)?.label
              : "All Available Utilities"}{" "}
            ({filteredTools.length})
          </h2>
        </div>

        {filteredTools.length === 0 ? (
          <div className="py-16 text-center border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-3xl">
            <p className="text-neutral-500 dark:text-neutral-400 font-medium">
              No developer tools found matching your query.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory(null);
              }}
              className="mt-3 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface ToolCardProps {
  tool: any;
  compact?: boolean;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool, compact = false }) => {
  const { isFavorite, toggleFavorite } = useFavoritesStore();
  const favorite = isFavorite(tool.id);
  const cat = categories.find((c) => c.id === tool.category);

  return (
    <div className="group relative bg-neutral-50 hover:bg-white dark:bg-neutral-900/80 dark:hover:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 hover:border-blue-500/40 dark:hover:border-blue-500/40 rounded-2xl p-5 transition-all duration-200 shadow-xs hover:shadow-lg hover:shadow-blue-500/5 flex flex-col justify-between">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
            {cat?.label || tool.category}
          </span>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(tool.id);
            }}
            aria-label={favorite ? "Remove favorite" : "Add favorite"}
            className="p-1 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-400 hover:text-amber-500 transition-colors"
          >
            <Star className={`w-4 h-4 ${favorite ? "fill-amber-500 text-amber-500" : ""}`} />
          </button>
        </div>

        <Link to={tool.route} className="block group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          <h3 className="font-bold text-base text-neutral-900 dark:text-white flex items-center justify-between">
            <span>{tool.name}</span>
            <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500" />
          </h3>
        </Link>

        {!compact && (
          <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
            {tool.description}
          </p>
        )}
      </div>

      {!compact && tool.tags && tool.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-4 pt-3 border-t border-neutral-200/60 dark:border-neutral-800/60">
          {tool.tags.slice(0, 3).map((tag: string) => (
            <span
              key={tag}
              className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-neutral-200/60 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
