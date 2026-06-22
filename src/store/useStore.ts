import { create } from "zustand";

interface StoreState {
  isGetQuotesOpen: boolean;
  openGetQuotes: () => void;
  closeGetQuotes: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

export const useStore = create<StoreState>((set) => ({
  isGetQuotesOpen: false,
  openGetQuotes: () => set({ isGetQuotesOpen: true }),
  closeGetQuotes: () => set({ isGetQuotesOpen: false }),
  isCartOpen: false,
  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
}));
