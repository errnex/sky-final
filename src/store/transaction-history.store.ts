"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LocalActionHistoryItem } from "@/types/transaction";

type TransactionHistoryState = {
  items: LocalActionHistoryItem[];
  addItem: (item: LocalActionHistoryItem) => void;
  updateItem: (id: string, item: Partial<LocalActionHistoryItem>) => void;
  clear: () => void;
};

export const useTransactionHistoryStore = create<TransactionHistoryState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => ({
          items: [item, ...state.items.filter((entry) => entry.hash !== item.hash)]
        })),
      updateItem: (id, item) =>
        set((state) => ({
          items: state.items.map((entry) => (entry.id === id ? { ...entry, ...item } : entry))
        })),
      clear: () => set({ items: [] })
    }),
    {
      name: "sailor-pharos-action-history"
    }
  )
);
