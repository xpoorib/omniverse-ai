import { create } from "zustand";
import type { MarketQuote } from "../types";
import { fetchMarketDashboard } from "../services/markets";

interface MarketState {
  quotes: MarketQuote[];
  loading: boolean;
  error: string | null;
  lastUpdated: number | null;
  favorites: string[];
  refresh: (currency?: string) => Promise<void>;
  toggleFavorite: (symbol: string) => void;
}

export const useMarketStore = create<MarketState>((set, get) => ({
  quotes: [],
  loading: false,
  error: null,
  lastUpdated: null,
  favorites: ["XAU", "BTC", "ETH"],
  refresh: async (currency = "USD") => {
    set({ loading: true, error: null });
    try {
      const quotes = await fetchMarketDashboard(currency);
      set({ quotes, loading: false, lastUpdated: Date.now() });
    } catch (e) {
      set({ loading: false, error: e instanceof Error ? e.message : String(e) });
    }
  },
  toggleFavorite: (symbol) => {
    const favs = get().favorites.includes(symbol)
      ? get().favorites.filter((f) => f !== symbol)
      : [...get().favorites, symbol];
    set({ favorites: favs });
  },
}));
