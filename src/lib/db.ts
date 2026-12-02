/**
 * Local persistence layer.
 * - Tauri: SQLite via tauri-plugin-sql (chats, settings, profiles, history).
 * - Browser: localStorage fallback (same schema, JSON).
 * All data stays on-device. No telemetry.
 */
import { isTauri } from "./utils";

const LS_PREFIX = "omniverse_db_";

async function lsGet<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function lsSet(key: string, value: unknown): Promise<void> {
  localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
}

export async function dbGet<T>(key: string, fallback: T): Promise<T> {
  if (isTauri()) {
    try {
      const { default: Database } = await import("@tauri-apps/plugin-sql");
      const db = await Database.load("sqlite:omniverse.db");
      const rows = await db.select<{ value: string }[]>("SELECT value FROM kv WHERE key = $1", [key]);
      if (rows.length) return JSON.parse(rows[0].value) as T;
      return fallback;
    } catch {
      return lsGet(key, fallback);
    }
  }
  return lsGet(key, fallback);
}

export async function dbSet(key: string, value: unknown): Promise<void> {
  if (isTauri()) {
    try {
      const { default: Database } = await import("@tauri-apps/plugin-sql");
      const db = await Database.load("sqlite:omniverse.db");
      await db.execute("INSERT INTO kv (key, value) VALUES ($1, $2) ON CONFLICT(key) DO UPDATE SET value = $2", [
        key,
        JSON.stringify(value),
      ]);
      return;
    } catch {
      /* fall through */
    }
  }
  await lsSet(key, value);
}

export async function dbInit(): Promise<void> {
  if (isTauri()) {
    try {
      const { default: Database } = await import("@tauri-apps/plugin-sql");
      const db = await Database.load("sqlite:omniverse.db");
      await db.execute(`CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL)`);
    } catch {
      /* browser fallback */
    }
  }
}
