# API Connectors

Omniverse AI supports any provider via a small adapter interface (`src/providers/`).

## Built-in kinds

| Kind | Protocol | Example base URL |
|---|---|---|
| `openai-compatible` | `POST /chat/completions` (streaming SSE) | `https://api.openai.com/v1`, `https://openrouter.ai/api/v1` |
| `anthropic-compatible` | `POST /messages` | `https://api.anthropic.com/v1` |
| `gemini-compatible` | `POST /models/{m}:generateContent` | `https://generativelanguage.googleapis.com/v1beta` |
| `ollama` | `POST /api/chat` | `http://localhost:11434` |
| `custom-http` | OpenAI-style `/chat/completions` | any |

## Adding a provider (UI)

Settings → API Connections → pick a preset or enter base URL + model + key → **Test** → **Add**. Keys go to the OS keychain.

## Adding a provider (code)

1. Create `src/providers/myprovider.ts` implementing `ProviderAdapter` (`chat`, `test`, `listModels`).
2. Register it in `src/providers/index.ts` (`ADAPTERS` + `PROVIDER_PRESETS`).
3. Add tests in `src/providers/myprovider.test.ts`.

## Security

- Never log keys. Adapters receive the key in-memory only.
- Validate base URLs (HTTPS except `localhost` for Ollama).
- Respect provider rate limits; surface errors verbatim (truncated).
