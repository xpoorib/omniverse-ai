# Browser Profiles

## Model

Each profile has isolated cookies, localStorage, cache, history, and settings. Profiles are stored in SQLite (`profiles` table) and referenced by the Secure Browser webview.

## Importing Chrome / Chromium / Edge

Profiles → Import: point to the browser's **user-data directory** (e.g. `~/.config/google-chrome`). Omniverse references it read-only and launches it in an isolated container — it never writes to the original browser's files.

> Import is best-effort: Chromium's profile format changes between versions. If import fails, create a fresh Omniverse profile instead.

## Warning

Profiles improve **separation**, not anonymity. Websites can still fingerprint you across profiles if you use the same accounts. Combine with Tor/proxy for stronger privacy (see [PRIVACY.md](./PRIVACY.md)).
