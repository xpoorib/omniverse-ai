import type { ApiConnection, ChatMessage, ConnectionTestResult } from "../types";

export interface ChatRequest {
  connection: ApiConnection;
  apiKey: string | null;
  messages: ChatMessage[];
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  onToken?: (delta: string) => void;
  signal?: AbortSignal;
}

export interface ChatResult {
  content: string;
  model: string;
  tokensUsed?: number;
}

export interface ProviderAdapter {
  kind: string;
  chat(req: ChatRequest): Promise<ChatResult>;
  test(connection: ApiConnection, apiKey: string | null): Promise<ConnectionTestResult>;
  listModels(connection: ApiConnection, apiKey: string | null): Promise<string[]>;
}

export function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

export async function fetchJson(url: string, init: RequestInit): Promise<unknown> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${body.slice(0, 300) || res.statusText}`);
  }
  return res.json();
}
