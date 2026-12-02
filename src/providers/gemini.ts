import type { ApiConnection, ConnectionTestResult } from "../types";
import { fetchJson, joinUrl, type ChatRequest, type ChatResult, type ProviderAdapter } from "./types";

export const geminiAdapter: ProviderAdapter = {
  kind: "gemini-compatible",
  async chat(req: ChatRequest): Promise<ChatResult> {
    const { connection, apiKey } = req;
    const url = `${joinUrl(connection.baseUrl, `/models/${connection.model}:generateContent`)}?key=${encodeURIComponent(apiKey ?? "")}`;
    const contents = req.messages
      .filter((m) => m.role !== "system")
      .map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: req.signal,
      body: JSON.stringify({
        contents,
        systemInstruction: req.systemPrompt ? { parts: [{ text: req.systemPrompt }] } : undefined,
        generationConfig: { temperature: req.temperature, maxOutputTokens: req.maxTokens },
      }),
    });
    if (!res.ok) throw new Error(`Gemini error ${res.status}: ${(await res.text()).slice(0, 400)}`);
    const j = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
      usageMetadata?: { totalTokenCount?: number };
    };
    const content = j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    return { content, model: connection.model, tokensUsed: j.usageMetadata?.totalTokenCount };
  },
  async test(connection: ApiConnection, apiKey: string | null): Promise<ConnectionTestResult> {
    const t0 = performance.now();
    try {
      await fetchJson(`${joinUrl(connection.baseUrl, "/models")}?key=${encodeURIComponent(apiKey ?? "")}`, {});
      return { ok: true, latencyMs: Math.round(performance.now() - t0), message: "Connected" };
    } catch (e) {
      return { ok: false, message: e instanceof Error ? e.message : String(e) };
    }
  },
  async listModels(connection: ApiConnection, apiKey: string | null): Promise<string[]> {
    const j = (await fetchJson(`${joinUrl(connection.baseUrl, "/models")}?key=${encodeURIComponent(apiKey ?? "")}`, {})) as {
      models?: { name: string }[];
    };
    return (j.models ?? []).map((m) => m.name.replace("models/", ""));
  },
};
