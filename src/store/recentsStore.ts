import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RecentsState {
  recents: string[]; // list of tool IDs, most recent first (max 20)
  addRecent: (toolId: string) => void;
  clearRecents: () => void;
}

export const useRecentsStore = create<RecentsState>()(
  persist(
    (set, get) => ({
      recents: [],
      addRecent: (toolId: string) => {
        const current = get().recents.filter((id) => id !== toolId);
        set({ recents: [toolId, ...current].slice(0, 20) });
      },
      clearRecents: () => set({ recents: [] }),
    }),
    {
      name: "devtoolbox-recents",
    }
  )
);
