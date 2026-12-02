import { describe, it, expect, vi } from "vitest";
import { openaiAdapter } from "./openai";
import type { ApiConnection } from "../types";

const conn: ApiConnection = {
  id: "c1", name: "Test", kind: "openai-compatible",
  baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini",
  apiKeyRef: "conn:test", enabled: true, createdAt: 0, updatedAt: 0,
};

describe("openaiAdapter", () => {
  it("parses chat response", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      json: async () => ({ choices: [{ message: { content: "hi" } }], usage: { total_tokens: 5 } }),
    })));
    const r = await openaiAdapter.chat({ connection: conn, apiKey: "k", messages: [{ id: "1", role: "user", content: "hi", createdAt: 0 }], systemPrompt: "", temperature: 0.7, maxTokens: 100 });
    expect(r.content).toBe("hi");
    expect(r.tokensUsed).toBe(5);
    vi.unstubAllGlobals();
  });

  it("test() reports failure on HTTP error", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false, status: 401, text: async () => "bad key" })));
    const r = await openaiAdapter.test(conn, "bad");
    expect(r.ok).toBe(false);
    vi.unstubAllGlobals();
  });
});
