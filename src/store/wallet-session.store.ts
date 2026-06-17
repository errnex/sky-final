"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WalletAuthState } from "@/types/wallet";

export const useWalletSessionStore = create<WalletAuthState>()(
  persist(
    (set) => ({
      session: undefined,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: undefined })
    }),
    {
      name: "sailor-pharos-wallet-session",
      partialize: (state) => ({ session: state.session })
    }
  )
);
