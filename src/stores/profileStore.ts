import { create } from "zustand";
import type { BrowserProfile, PrivacySettings } from "../types";
import { dbGet, dbSet } from "../lib/db";
import { uid } from "../lib/utils";
import { DEFAULT_PRIVACY } from "../services/privacy";

interface ProfileState {
  profiles: BrowserProfile[];
  privacy: PrivacySettings;
  load: () => Promise<void>;
  createProfile: (name: string, kind: BrowserProfile["kind"], color: string) => Promise<void>;
  deleteProfile: (id: string) => Promise<void>;
  setDefault: (id: string) => Promise<void>;
  updatePrivacy: (patch: Partial<PrivacySettings>) => Promise<void>;
  importProfile: (from: "chrome" | "chromium" | "edge", path: string) => Promise<void>;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profiles: [],
  privacy: DEFAULT_PRIVACY,
  load: async () => {
    const [profiles, privacy] = await Promise.all([
      dbGet<BrowserProfile[]>("profiles", []),
      dbGet<PrivacySettings>("privacy", DEFAULT_PRIVACY),
    ]);
    set({ profiles, privacy });
  },
  createProfile: async (name, kind, color) => {
    const p: BrowserProfile = { id: uid("profile"), name, kind, color, icon: "folder", isDefault: get().profiles.length === 0, createdAt: Date.now() };
    const profiles = [...get().profiles, p];
    set({ profiles });
    await dbSet("profiles", profiles);
  },
  deleteProfile: async (id) => {
    const profiles = get().profiles.filter((p) => p.id !== id);
    set({ profiles });
    await dbSet("profiles", profiles);
  },
  setDefault: async (id) => {
    const profiles = get().profiles.map((p) => ({ ...p, isDefault: p.id === id }));
    set({ profiles });
    await dbSet("profiles", profiles);
  },
  updatePrivacy: async (patch) => {
    const privacy = { ...get().privacy, ...patch };
    set({ privacy });
    await dbSet("privacy", privacy);
  },
  importProfile: async (from, path) => {
    const p: BrowserProfile = {
      id: uid("profile"),
      name: `${from[0].toUpperCase()}${from.slice(1)} import`,
      kind: "custom",
      color: "#64748b",
      icon: "import",
      isDefault: false,
      createdAt: Date.now(),
      importedPath: path,
      importedFrom: from,
    };
    const profiles = [...get().profiles, p];
    set({ profiles });
    await dbSet("profiles", profiles);
  },
}));
