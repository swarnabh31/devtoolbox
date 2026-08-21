import React, { lazy, Suspense } from "react";
import { Routes, Route, useParams } from "react-router-dom";
import { Dashboard } from "../pages/Dashboard";
import { CategoryPage } from "../pages/CategoryPage";
import { FavoritesPage } from "../pages/FavoritesPage";
import { RecentsPage } from "../pages/RecentsPage";
import { SettingsPage } from "../pages/SettingsPage";
import { tools } from "../registry/tools";

// Auto-discover every tool component under src/tools/<category>/<toolId>/index.tsx
// Each tool module MUST have a default export React component.
const toolModules = import.meta.glob("../tools/**/index.tsx");

const TOOL_COMPONENTS: Record<
  string,
  React.LazyExoticComponent<React.ComponentType<any>>
> = {};

for (const [path, loader] of Object.entries(toolModules)) {
  const match = path.match(/([^/]+)\/index\.tsx$/);
  if (match) {
    TOOL_COMPONENTS[match[1]] = lazy(loader as any);
  }
}

const DynamicToolResolver: React.FC = () => {
  const { toolId } = useParams<{ toolId: string }>();
  const toolMeta = tools.find((t) => t.id === toolId);

  if (!toolMeta) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold">Tool Not Found</h2>
        <p className="text-xs text-neutral-500 mt-2">
          The requested utility &quot;{toolId}&quot; does not exist in the registry.
        </p>
      </div>
    );
  }

  const ToolComponent = toolId ? TOOL_COMPONENTS[toolId] : undefined;

  if (ToolComponent) {
    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <ToolComponent />
      </Suspense>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <h2 className="text-xl font-bold">Tool Not Implemented</h2>
      <p className="text-xs text-neutral-500 mt-2">
        The utility &quot;{toolId}&quot; is registered but does not have a
        dedicated component yet.
      </p>
    </div>
  );
};

export const AppRouter: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/category/:categoryId" element={<CategoryPage />} />
      <Route path="/favorites" element={<FavoritesPage />} />
      <Route path="/recents" element={<RecentsPage />} />
      <Route path="/settings" element={<SettingsPage />} />

      {/* Dynamic Tool Route */}
      <Route path="/tools/:category/:toolId" element={<DynamicToolResolver />} />

      {/* Fallback */}
      <Route path="*" element={<Dashboard />} />
    </Routes>
  );
};