import React from "react";
import { Link } from "react-router-dom";
import { History, Trash2, ArrowUpRight } from "lucide-react";
import { useRecentsStore } from "../store/recentsStore";
import { tools } from "../registry/tools";
import { categories } from "../registry/categories";

export const RecentsPage: React.FC = () => {
  const { recents, clearRecents } = useRecentsStore();

  const recentTools = recents
    .map((id) => tools.find((t) => t.id === id))
    .filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <History className="w-6 h-6 text-purple-500" />
            <span>Recently Visited Utilities</span>
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            History of tools accessed during this session and previous visits.
          </p>
        </div>

        {recentTools.length > 0 && (
          <button
            onClick={clearRecents}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {recentTools.length === 0 ? (
        <div className="py-20 text-center border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-3xl">
          <History className="w-10 h-10 text-purple-400 mx-auto mb-3 opacity-60" />
          <p className="text-neutral-700 dark:text-neutral-300 font-semibold">
            No history yet
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            As you use different utilities, your recent tools will appear here automatically.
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
          {recentTools.map((tool) => {
            if (!tool) return null;
            const cat = categories.find((c) => c.id === tool.category);
            return (
              <div
                key={tool.id}
                className="group relative bg-neutral-50 hover:bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-purple-500/40 rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    {cat?.label || tool.category}
                  </span>

                  <Link
                    to={tool.route}
                    className="block font-bold text-base text-neutral-900 dark:text-white group-hover:text-purple-500 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span>{tool.name}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-purple-500" />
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
