import { create } from "zustand";
import type { ApiConnection, Conversation, Folder } from "../types";
import { dbGet, dbSet } from "../lib/db";
import { uid } from "../lib/utils";
import { storeSecret, readSecret, deleteSecret } from "../lib/secureStorage";
import { getAdapter } from "../providers";

interface ChatState {
  connections: ApiConnection[];
  conversations: Conversation[];
  folders: Folder[];
  activeId: string | null;
  streaming: Record<string, string>;
  status: Record<string, "idle" | "loading" | "error">;
  errors: Record<string, string>;
  load: () => Promise<void>;
  addConnection: (c: Omit<ApiConnection, "id" | "apiKeyRef" | "createdAt" | "updatedAt">, apiKey: string) => Promise<ApiConnection>;
  updateConnection: (id: string, patch: Partial<ApiConnection>, apiKey?: string) => Promise<void>;
  removeConnection: (id: string) => Promise<void>;
  testConnection: (id: string) => Promise<{ ok: boolean; message: string; latencyMs?: number }>;
  newConversation: (connectionId?: string) => string;
  setActive: (id: string) => void;
  sendMessage: (conversationId: string, text: string) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  renameConversation: (id: string, title: string) => Promise<void>;
  addFolder: (name: string) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
  exportAll: () => string;
  importAll: (json: string) => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  connections: [],
  conversations: [],
  folders: [],
  activeId: null,
  streaming: {},
  status: {},
  errors: {},

  load: async () => {
    const [connections, conversations, folders] = await Promise.all([
      dbGet<ApiConnection[]>("connections", []),
      dbGet<Conversation[]>("conversations", []),
      dbGet<Folder[]>("folders", []),
    ]);
    set({ connections, conversations, folders, activeId: conversations[0]?.id ?? null });
  },

  addConnection: async (c, apiKey) => {
    const conn: ApiConnection = {
      ...c,
      id: uid("conn"),
      apiKeyRef: `conn:${uid("key")}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    if (apiKey) await storeSecret(conn.apiKeyRef, apiKey);
    const connections = [...get().connections, conn];
    set({ connections });
    await dbSet("connections", connections);
    return conn;
  },

  updateConnection: async (id, patch, apiKey) => {
    const connections = get().connections.map((c) => (c.id === id ? { ...c, ...patch, updatedAt: Date.now() } : c));
    set({ connections });
    await dbSet("connections", connections);
    if (apiKey !== undefined) {
      const conn = connections.find((c) => c.id === id);
      if (conn) {
        if (apiKey) await storeSecret(conn.apiKeyRef, apiKey);
        else await deleteSecret(conn.apiKeyRef);
      }
    }
  },

  removeConnection: async (id) => {
    const conn = get().connections.find((c) => c.id === id);
    if (conn) await deleteSecret(conn.apiKeyRef);
    const connections = get().connections.filter((c) => c.id !== id);
    set({ connections });
    await dbSet("connections", connections);
  },

  testConnection: async (id) => {
    const conn = get().connections.find((c) => c.id === id);
    if (!conn) return { ok: false, message: "Not found" };
    const apiKey = await readSecret(conn.apiKeyRef);
    return getAdapter(conn.kind).test(conn, apiKey);
  },

  newConversation: (connectionId) => {
    const conv: Conversation = {
      id: uid("conv"),
      title: "New chat",
      folderId: null,
      pinned: false,
      connectionId: connectionId ?? get().connections[0]?.id ?? null,
      systemPrompt: "",
      temperature: 0.7,
      maxTokens: 2048,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const conversations = [conv, ...get().conversations];
    set({ conversations, activeId: conv.id });
    void dbSet("conversations", conversations);
    return conv.id;
  },

  setActive: (id) => set({ activeId: id }),

  sendMessage: async (conversationId, text) => {
    const conv = get().conversations.find((c) => c.id === conversationId);
    if (!conv) return;
    const conn = get().connections.find((c) => c.id === conv.connectionId);
    if (!conn) {
      set({ errors: { ...get().errors, [conversationId]: "No AI connection selected. Add one in Settings → API Connections." } });
      return;
    }
    const userMsg = { id: uid("msg"), role: "user" as const, content: text, createdAt: Date.now() };
    let conversations = get().conversations.map((c) =>
      c.id === conversationId
        ? { ...c, messages: [...c.messages, userMsg], title: c.messages.length === 0 ? text.slice(0, 40) : c.title, updatedAt: Date.now() }
        : c
    );
    set({ conversations, status: { ...get().status, [conversationId]: "loading" }, errors: { ...get().errors, [conversationId]: "" } });
    await dbSet("conversations", conversations);

    const apiKey = await readSecret(conn.apiKeyRef);
    const adapter = getAdapter(conn.kind);
    const fresh = get().conversations.find((c) => c.id === conversationId)!;
    try {
      const result = await adapter.chat({
        connection: conn,
        apiKey,
        messages: fresh.messages,
        systemPrompt: fresh.systemPrompt,
        temperature: fresh.temperature,
        maxTokens: fresh.maxTokens,
        onToken: (delta) => {
          set({ streaming: { ...get().streaming, [conversationId]: (get().streaming[conversationId] ?? "") + delta } });
        },
      });
      const assistantMsg = { id: uid("msg"), role: "assistant" as const, content: result.content, createdAt: Date.now(), model: result.model, tokensUsed: result.tokensUsed };
      conversations = get().conversations.map((c) =>
        c.id === conversationId ? { ...c, messages: [...c.messages, assistantMsg], updatedAt: Date.now() } : c
      );
      set({ conversations, streaming: { ...get().streaming, [conversationId]: "" }, status: { ...get().status, [conversationId]: "idle" } });
      await dbSet("conversations", conversations);
    } catch (e) {
      set({
        status: { ...get().status, [conversationId]: "error" },
        errors: { ...get().errors, [conversationId]: e instanceof Error ? e.message : String(e) },
        streaming: { ...get().streaming, [conversationId]: "" },
      });
    }
  },

  deleteConversation: async (id) => {
    const conversations = get().conversations.filter((c) => c.id !== id);
    set({ conversations, activeId: conversations[0]?.id ?? null });
    await dbSet("conversations", conversations);
  },

  togglePin: async (id) => {
    const conversations = get().conversations.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c));
    set({ conversations });
    await dbSet("conversations", conversations);
  },

  renameConversation: async (id, title) => {
    const conversations = get().conversations.map((c) => (c.id === id ? { ...c, title } : c));
    set({ conversations });
    await dbSet("conversations", conversations);
  },

  addFolder: async (name) => {
    const folders = [...get().folders, { id: uid("folder"), name, createdAt: Date.now() }];
    set({ folders });
    await dbSet("folders", folders);
  },

  deleteFolder: async (id) => {
    const folders = get().folders.filter((f) => f.id !== id);
    const conversations = get().conversations.map((c) => (c.folderId === id ? { ...c, folderId: null } : c));
    set({ folders, conversations });
    await dbSet("folders", folders);
    await dbSet("conversations", conversations);
  },

  exportAll: () => JSON.stringify({ conversations: get().conversations, folders: get().folders }, null, 2),

  importAll: async (json) => {
    const data = JSON.parse(json) as { conversations?: Conversation[]; folders?: Folder[] };
    if (data.conversations) {
      set({ conversations: [...data.conversations, ...get().conversations] });
      await dbSet("conversations", get().conversations);
    }
    if (data.folders) {
      set({ folders: [...data.folders, ...get().folders] });
      await dbSet("folders", get().folders);
    }
  },
}));
