# Omniverse AI

**Privacy-first, all-in-one AI workspace & secure browsing suite** — a cross-platform desktop app (Windows, macOS, Linux) that combines universal AI chat, offline translation, secure browsing, browser profiles, private search, live markets, official AI leaderboards, and an extensible tool/plugin system.

Built with **Tauri 2 + React + TypeScript + Zustand + SQLite**. Zero telemetry. Local-first.

> **Honest privacy:** Omniverse AI reduces tracking but cannot guarantee complete anonymity. No app can. See [PRIVACY.md](./PRIVACY.md) and [SECURITY.md](./SECURITY.md).

## Features

| Area | Highlights |
|---|---|
| **AI Chat** | OpenAI / Anthropic / Gemini / Ollama / custom HTTP providers, streaming, markdown + code highlighting, folders, pinning, search, export/import, system prompts, personas, temperature, token usage |
| **Translation** | 20+ languages, auto-detect, offline engine (default), opt-in online provider, tones (formal→slang), dialect modes (fa-IR/fa-AF/fa-TJ, ar-MSA/EG/SA, en-US/GB), history with search/export |
| **Secure Browser** | Tracker/ad blocking, HTTPS-only, DoH, fingerprint resistance, first-party isolation, WebRTC protection, Tor mode, proxy, private windows, security dashboard |
| **Profiles** | Isolated work/personal/testing/shopping/social/dev profiles, Chrome/Chromium/Edge import, default profile, backup/export, secure deletion |
| **Search** | Google, Bing, DuckDuckGo, Brave, Startpage, Mojeek, SearXNG, Wikipedia, GitHub, Stack Overflow, YouTube + custom engines, private mode, send-to-AI |
| **Markets** | Live gold (XAU), FX (Frankfurter/ECB), crypto (CoinGecko), watchlist, converter — with source attribution. Not investment advice |
| **Leaderboards** | Official LMArena, Hugging Face Open LLM Leaderboard, Stanford HELM — with methodology + source links. No fabricated rankings |
| **Tools & Plugins** | Command palette (Ctrl+K), notes, summarizer, code assistant, converter, OCR, research, password generator, unit/currency converter, clipboard manager, tasks, system cleaner, sandboxed plugins |

## Quick start

```bash
npm install
npm run tauri:dev      # dev mode
npm run tauri:build    # production bundles (Win/macOS/Linux)
```

See [INSTALLATION.md](./INSTALLATION.md) for prerequisites (Rust, system deps) and packaging.

## Docs

- [INSTALLATION.md](./INSTALLATION.md) — setup, dev, packaging
- [SECURITY.md](./SECURITY.md) — threat model, audit, vulnerability reporting
- [PRIVACY.md](./PRIVACY.md) — zero-telemetry policy, data inventory
- [API_CONNECTORS.md](./API_CONNECTORS.md) — adding AI providers
- [OFFLINE_TRANSLATION.md](./OFFLINE_TRANSLATION.md) — offline engine & models
- [BROWSER_PROFILES.md](./BROWSER_PROFILES.md) — profile isolation & import
- [PLUGINS.md](./PLUGINS.md) — plugin developer guide
- [CONTRIBUTING.md](./CONTRIBUTING.md) — contribution workflow

## Stack

- **Shell:** Tauri 2 (Rust) — small, fast, least-privilege IPC, CSP
- **UI:** React 18 + TypeScript + Tailwind 4 + lucide-react
- **State:** Zustand
- **DB:** SQLite via tauri-plugin-sql (+ localStorage fallback for browser preview)
- **Secrets:** OS keychain via Rust `keyring` crate (AES-GCM vault fallback)
- **i18n:** English + Persian (RTL), extensible

## License

MIT — see `LICENSE` (add before first release). Third-party attributions in [NOTICE.md](./NOTICE.md).
