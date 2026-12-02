import type { ProviderKind } from "../types";
import type { ProviderAdapter } from "./types";
import { openaiAdapter } from "./openai";
import { anthropicAdapter } from "./anthropic";
import { geminiAdapter } from "./gemini";
import { ollamaAdapter } from "./ollama";
import { customAdapter } from "./custom";

export const ADAPTERS: Record<ProviderKind, ProviderAdapter> = {
  "openai-compatible": openaiAdapter,
  "anthropic-compatible": anthropicAdapter,
  "gemini-compatible": geminiAdapter,
  ollama: ollamaAdapter,
  "custom-http": customAdapter,
};

export function getAdapter(kind: ProviderKind): ProviderAdapter {
  return ADAPTERS[kind];
}

export const PROVIDER_PRESETS: { kind: ProviderKind; label: string; baseUrl: string; model: string }[] = [
  { kind: "openai-compatible", label: "OpenAI", baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  { kind: "openai-compatible", label: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", model: "openai/gpt-4o-mini" },
  { kind: "anthropic-compatible", label: "Anthropic", baseUrl: "https://api.anthropic.com/v1", model: "claude-3-5-sonnet-latest" },
  { kind: "gemini-compatible", label: "Google Gemini", baseUrl: "https://generativelanguage.googleapis.com/v1beta", model: "gemini-1.5-flash" },
  { kind: "ollama", label: "Ollama (local)", baseUrl: "http://localhost:11434", model: "llama3.1" },
  { kind: "custom-http", label: "Custom HTTP", baseUrl: "https://example.com/v1", model: "custom-model" },
];
