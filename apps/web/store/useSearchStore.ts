"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_KEYS } from "@/lib/constants";

export interface RecentSearch {
  fromId: string;
  toId: string;
  fromName: string;
  toName: string;
  date: string;
  searchedAt: string;
}

interface SearchState {
  recentSearches: RecentSearch[];
  addRecentSearch: (entry: Omit<RecentSearch, "searchedAt">) => void;
  clearRecentSearches: () => void;
}

export const useSearchStore = create<SearchState>()(
  persist(
    (set, get) => ({
      recentSearches: [
        {
          fromId: "delhi",
          toId: "dharamshala",
          fromName: "Delhi",
          toName: "Dharamshala",
          date: "",
          searchedAt: new Date().toISOString(),
        },
        {
          fromId: "delhi",
          toId: "manali",
          fromName: "Delhi",
          toName: "Manali",
          date: "",
          searchedAt: new Date().toISOString(),
        },
      ],
      addRecentSearch: (entry) => {
        const current = get().recentSearches.filter(
          (r) => !(r.fromId === entry.fromId && r.toId === entry.toId)
        );
        const next: RecentSearch[] = [
          { ...entry, searchedAt: new Date().toISOString() },
          ...current,
        ].slice(0, 5);
        set({ recentSearches: next });
      },
      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    {
      name: STORAGE_KEYS.RECENT_SEARCHES,
    }
  )
);
