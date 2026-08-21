import React from "react";
import { useParams, Link } from "react-router-dom";
import { categories } from "../registry/categories";
import { tools } from "../registry/tools";
import { Star, ArrowUpRight } from "lucide-react";
import { useFavoritesStore } from "../store/favoritesStore";

export const CategoryPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const category = categories.find((c) => c.id === categoryId);
  const categoryTools = tools.filter((t) => t.category === categoryId);
  const { isFavorite, toggleFavorite } = useFavoritesStore();

  if (!category) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Category Not Found</h1>
        <Link to="/" className="mt-4 inline-block text-blue-500 hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
          Category Suite
        </span>
        <h1 className="text-3xl font-extrabold text-neutral-900 dark:text-white mt-1">
          {category.label}
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-2xl">
          {category.description}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categoryTools.map((tool) => {
          const favorite = isFavorite(tool.id);
          return (
            <div
              key={tool.id}
              className="group relative bg-neutral-50 hover:bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-blue-500/40 rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    {category.label}
                  </span>
                  <button
                    onClick={() => toggleFavorite(tool.id)}
                    className="p-1 text-neutral-400 hover:text-amber-500"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        favorite ? "fill-amber-500 text-amber-500" : ""
                      }`}
                    />
                  </button>
                </div>

                <Link
                  to={tool.route}
                  className="block font-bold text-base text-neutral-900 dark:text-white group-hover:text-blue-500 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span>{tool.name}</span>
                    <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500" />
                  </div>
                </Link>

                <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2">
                  {tool.description}
                </p>
              </div>

              {tool.tags && tool.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800">
                  {tool.tags.map((tag) => (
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
        })}
      </div>
    </div>
  );
};
