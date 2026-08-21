import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FavoritesState {
  favorites: string[]; // array of tool IDs
  toggleFavorite: (toolId: string) => void;
  isFavorite: (toolId: string) => boolean;
  clearFavorites: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: ["json-formatter", "word-counter", "base64-encoder", "uuid-generator", "hash-generator"],
      toggleFavorite: (toolId: string) => {
        const { favorites } = get();
        if (favorites.includes(toolId)) {
          set({ favorites: favorites.filter((id) => id !== toolId) });
        } else {
          set({ favorites: [...favorites, toolId] });
        }
      },
      isFavorite: (toolId: string) => get().favorites.includes(toolId),
      clearFavorites: () => set({ favorites: [] }),
    }),
    {
      name: "devtoolbox-favorites",
    }
  )
);
