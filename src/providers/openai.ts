import type { ApiConnection, ConnectionTestResult } from "../types";
import { fetchJson, joinUrl, type ChatRequest, type ChatResult, type ProviderAdapter } from "./types";

export const openaiAdapter: ProviderAdapter = {
  kind: "openai-compatible",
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
      body: JSON.stringify({
        model: connection.model,
        messages,
        temperature: req.temperature,
        max_tokens: req.maxTokens,
        stream: !!req.onToken,
      }),
    });
    if (!res.ok) throw new Error(`Provider error ${res.status}: ${(await res.text()).slice(0, 400)}`);
    if (req.onToken && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split("\n")) {
          const t = line.trim();
          if (!t.startsWith("data:")) continue;
          const data = t.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const j = JSON.parse(data);
            const delta: string = j.choices?.[0]?.delta?.content ?? "";
            if (delta) {
              full += delta;
              req.onToken(delta);
            }
          } catch {
            /* ignore partial */
          }
        }
      }
      return { content: full, model: connection.model };
    }
    const j = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: { total_tokens?: number };
    };
    return {
      content: j.choices?.[0]?.message?.content ?? "",
      model: connection.model,
      tokensUsed: j.usage?.total_tokens,
    };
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
    const j = (await fetchJson(joinUrl(connection.baseUrl, "/models"), { headers })) as {
      data?: { id: string }[];
    };
    return (j.data ?? []).map((m) => m.id);
  },
};
