import type { ApiConnection, ConnectionTestResult } from "../types";
import { fetchJson, joinUrl, type ChatRequest, type ChatResult, type ProviderAdapter } from "./types";

export const ollamaAdapter: ProviderAdapter = {
  kind: "ollama",
  async chat(req: ChatRequest): Promise<ChatResult> {
    const { connection } = req;
    const messages = [
      ...(req.systemPrompt ? [{ role: "system", content: req.systemPrompt }] : []),
      ...req.messages.filter((m) => m.role !== "system").map((m) => ({ role: m.role, content: m.content })),
    ];
    const res = await fetch(joinUrl(connection.baseUrl, "/api/chat"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: req.signal,
      body: JSON.stringify({ model: connection.model, messages, stream: !!req.onToken, options: { temperature: req.temperature, num_predict: req.maxTokens } }),
    });
    if (!res.ok) throw new Error(`Ollama error ${res.status}: ${(await res.text()).slice(0, 400)}`);
    if (req.onToken && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split("\n")) {
          if (!line.trim()) continue;
          try {
            const j = JSON.parse(line);
            const delta: string = j.message?.content ?? "";
            if (delta) {
              full += delta;
              req.onToken(delta);
            }
          } catch {
            /* ignore */
          }
        }
      }
      return { content: full, model: connection.model };
    }
    const j = (await res.json()) as { message?: { content?: string }; eval_count?: number };
    return { content: j.message?.content ?? "", model: connection.model, tokensUsed: j.eval_count };
  },
  async test(connection: ApiConnection): Promise<ConnectionTestResult> {
    const t0 = performance.now();
    try {
      await fetchJson(joinUrl(connection.baseUrl, "/api/tags"), {});
      return { ok: true, latencyMs: Math.round(performance.now() - t0), message: "Local Ollama reachable" };
    } catch (e) {
      return { ok: false, message: `Ollama not reachable at ${connection.baseUrl}. Is Ollama running? (${e instanceof Error ? e.message : String(e)})` };
    }
  },
  async listModels(connection: ApiConnection): Promise<string[]> {
    const j = (await fetchJson(joinUrl(connection.baseUrl, "/api/tags"), {})) as {
      models?: { name: string }[];
    };
    return (j.models ?? []).map((m) => m.name);
  },
};
