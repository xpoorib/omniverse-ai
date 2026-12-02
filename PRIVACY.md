# Privacy

## Zero-telemetry policy

Omniverse AI collects **no analytics, no crash reports, no tracking, no hidden data collection** by default. Telemetry is off unless you explicitly opt in (Settings → Telemetry). Even then, it is limited to anonymous usage counts — never content.

## What stays on your device

- Chats, folders, settings, profiles, translation history, bookmarks, notes, tasks
- API keys (OS keychain)
- Market watchlists, search engines, privacy settings

## What leaves your device (only when you act)

| Action | Destination |
|---|---|
| Send a chat message | The AI provider **you** configured |
| Enable online translation | MyMemory (opt-in only) |
| Search | The search engine you selected |
| Markets refresh | Frankfurter / CoinGecko (public APIs) |
| Tor mode | Tor network (opt-in) |

Offline mode (Settings) blocks all network except local Ollama.

## Honest limitations

Privacy features **reduce** tracking; they cannot guarantee anonymity. Your ISP, websites, and providers can still see metadata. For stronger privacy, combine profiles + Tor + VPN and understand their limits. See [SECURITY.md](./SECURITY.md).
