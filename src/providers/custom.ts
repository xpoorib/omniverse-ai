import type { ApiConnection, ConnectionTestResult } from "../types";
import { fetchJson, joinUrl, type ChatRequest, type ChatResult, type ProviderAdapter } from "./types";

/** Generic custom HTTP endpoint: expects OpenAI-style /chat/completions or raw {prompt} API. */
export const customAdapter: ProviderAdapter = {
  kind: "custom-http",
  async chat(req: ChatRequest): Promise<ChatResult> {
    const { connection, apiKey } = req;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    const messages = [
      ...(req.systemPrompt ? [{ role: "system", content: req.systemPrompt }] : []),
      ...req.messages.filter((m) => m.role !== "system").map((m) => ({ role: m.role, content: m.content })),
    ];
    const res = await fetch(joinUrl(connection.baseUrl, "/chat/completions"), {
      method: "POST",
      headers,
      signal: req.signal,
      body: JSON.stringify({ model: connection.model, messages, temperature: req.temperature, max_tokens: req.maxTokens }),
    });
    if (!res.ok) throw new Error(`Custom endpoint error ${res.status}: ${(await res.text()).slice(0, 400)}`);
    const j = (await res.json()) as { choices?: { message?: { content?: string } }[]; response?: string };
    return { content: j.choices?.[0]?.message?.content ?? j.response ?? "", model: connection.model };
  },
  async test(connection: ApiConnection, apiKey: string | null): Promise<ConnectionTestResult> {
    const t0 = performance.now();
    try {
      const headers: Record<string, string> = {};
      if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
      await fetchJson(joinUrl(connection.baseUrl, "/models"), { headers });
      return { ok: true, latencyMs: Math.round(performance.now() - t0), message: "Connected" };
    } catch (e) {
      return { ok: false, message: e instanceof Error ? e.message : String(e) };
    }
  },
  async listModels(connection: ApiConnection, apiKey: string | null): Promise<string[]> {
    const headers: Record<string, string> = {};
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    const j = (await fetchJson(joinUrl(connection.baseUrl, "/models"), { headers })) as { data?: { id: string }[] };
    return (j.data ?? []).map((m) => m.id);
  },
};
