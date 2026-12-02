import { create } from "zustand";
import type { AppSettings, Theme } from "../types";
import { dbGet, dbSet } from "../lib/db";

export type Section =
  | "home" | "chat" | "translate" | "browser" | "profiles" | "search"
  | "markets" | "leaderboard" | "tools" | "settings" | "privacy";

interface AppState {
  section: Section;
  setSection: (s: Section) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  loadSettings: () => Promise<void>;
  theme: Theme;
  setTheme: (t: Theme) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: "dark",
  language: "en",
  dir: "ltr",
  defaultConnectionId: null,
  defaultProfileId: null,
  defaultSearchEngineId: "google",
  localCurrency: "USD",
  region: "US",
  telemetryOptIn: false,
  onboardingDone: false,
  offlineMode: false,
};

export const useAppStore = create<AppState>((set, get) => ({
  section: "home",
  setSection: (s) => set({ section: s }),
  settings: DEFAULT_SETTINGS,
  updateSettings: async (patch) => {
    const next = { ...get().settings, ...patch };
    set({ settings: next });
    await dbSet("settings", next);
  },
  loadSettings: async () => {
    const s = await dbGet<AppSettings>("settings", DEFAULT_SETTINGS);
    set({ settings: s, theme: s.theme });
    applyTheme(s.theme);
    applyDir(s.dir);
  },
  theme: "dark",
  setTheme: async (t) => {
    set({ theme: t });
    applyTheme(t);
    await get().updateSettings({ theme: t });
  },
  sidebarOpen: true,
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  commandOpen: false,
  setCommandOpen: (v) => set({ commandOpen: v }),
  toast: null,
  showToast: (msg) => {
    set({ toast: msg });
    setTimeout(() => set({ toast: null }), 3000);
  },
}));

function applyTheme(t: Theme) {
  const root = document.documentElement;
  const resolved = t === "system" ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : t;
  root.setAttribute("data-theme", resolved);
}

function applyDir(d: "ltr" | "rtl") {
  document.documentElement.setAttribute("dir", d);
}
