import React from "react";
import { Link } from "react-router-dom";
import { Star, Trash2, ArrowUpRight } from "lucide-react";
import { useFavoritesStore } from "../store/favoritesStore";
import { tools } from "../registry/tools";
import { categories } from "../registry/categories";

export const FavoritesPage: React.FC = () => {
  const { favorites, clearFavorites, isFavorite, toggleFavorite } = useFavoritesStore();

  const favoriteTools = tools.filter((t) => favorites.includes(t.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
            <span>Saved Favorite Utilities</span>
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Quick access to your most frequently used developer utilities.
          </p>
        </div>

        {favoriteTools.length > 0 && (
          <button
            onClick={clearFavorites}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Favorites</span>
          </button>
        )}
      </div>

      {favoriteTools.length === 0 ? (
        <div className="py-20 text-center border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-3xl">
          <Star className="w-10 h-10 text-amber-400 mx-auto mb-3 opacity-60" />
          <p className="text-neutral-700 dark:text-neutral-300 font-semibold">
            No favorite tools saved yet
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Click the star icon on any utility card to pin it here for quick access.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            Browse Tool Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favoriteTools.map((tool) => {
            const cat = categories.find((c) => c.id === tool.category);
            return (
              <div
                key={tool.id}
                className="group relative bg-neutral-50 hover:bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/40 rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                      {cat?.label || tool.category}
                    </span>
                    <button
                      onClick={() => toggleFavorite(tool.id)}
                      className="p-1 text-amber-500 hover:text-neutral-400"
                    >
                      <Star className="w-4 h-4 fill-amber-500" />
                    </button>
                  </div>

                  <Link
                    to={tool.route}
                    className="block font-bold text-base text-neutral-900 dark:text-white group-hover:text-amber-500 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span>{tool.name}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-amber-500" />
                    </div>
                  </Link>

                  <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2">
                    {tool.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
