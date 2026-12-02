import type { ApiConnection, ConnectionTestResult } from "../types";
import { fetchJson, joinUrl, type ChatRequest, type ChatResult, type ProviderAdapter } from "./types";

export const anthropicAdapter: ProviderAdapter = {
  kind: "anthropic-compatible",
  async chat(req: ChatRequest): Promise<ChatResult> {
    const { connection, apiKey } = req;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "x-api-key": apiKey ?? "",
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    };
    const messages = req.messages
      .filter((m) => m.role !== "system")
      .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content }));
    const res = await fetch(joinUrl(connection.baseUrl, "/messages"), {
      method: "POST",
      headers,
      signal: req.signal,
      body: JSON.stringify({
        model: connection.model,
        system: req.systemPrompt || undefined,
        messages,
        max_tokens: req.maxTokens,
        temperature: req.temperature,
      }),
    });
    if (!res.ok) throw new Error(`Anthropic error ${res.status}: ${(await res.text()).slice(0, 400)}`);
    const j = (await res.json()) as {
      content?: { text?: string }[];
      usage?: { input_tokens?: number; output_tokens?: number };
    };
    const content = (j.content ?? []).map((c) => c.text ?? "").join("");
    return {
      content,
      model: connection.model,
      tokensUsed: (j.usage?.input_tokens ?? 0) + (j.usage?.output_tokens ?? 0),
    };
  },
  async test(connection: ApiConnection, apiKey: string | null): Promise<ConnectionTestResult> {
    const t0 = performance.now();
    try {
      // Lightweight probe: list models endpoint if available, else HEAD base.
      await fetchJson(joinUrl(connection.baseUrl, "/models"), {
        headers: { "x-api-key": apiKey ?? "", "anthropic-version": "2023-06-01" },
      });
      return { ok: true, latencyMs: Math.round(performance.now() - t0), message: "Connected" };
    } catch (e) {
      return { ok: false, message: e instanceof Error ? e.message : String(e) };
    }
  },
  async listModels(connection: ApiConnection, apiKey: string | null): Promise<string[]> {
    const j = (await fetchJson(joinUrl(connection.baseUrl, "/models"), {
      headers: { "x-api-key": apiKey ?? "", "anthropic-version": "2023-06-01" },
    })) as { data?: { id: string }[] };
    return (j.data ?? []).map((m) => m.id);
  },
};
