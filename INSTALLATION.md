# Installation

## Prerequisites

- **Node.js 20+** and npm
- **Rust 1.77+** (for Tauri builds): https://rustup.rs
- System deps per [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/):
  - **Windows:** WebView2 (preinstalled on Win 10/11)
  - **macOS:** Xcode Command Line Tools (`xcode-select --install`)
  - **Linux:** `libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev`

## Dev

```bash
npm install
npm run tauri:dev
```

Browser-only preview (no Rust): `npm run dev` → http://localhost:1420

## Build / package

```bash
npm run tauri:build
```

Outputs in `src-tauri/target/release/bundle/`:
- Windows: `.msi` / NSIS `.exe`
- macOS: `.dmg` / `.app`
- Linux: `.deb` / `.AppImage`

## crates.io mirror (slow/blocked network, e.g. Iran)

If `tauri:build` fails with `failed to load source for dependency` / `download of config.json failed` / `transfer too slow`, your network cannot reach crates.io. Use a mirror:

1. Copy `src-tauri/.cargo/config.toml.example` to:
   - Windows: `%USERPROFILE%\.cargo\config.toml`
   - macOS/Linux: `~/.cargo/config.toml`
2. Re-run `npm run tauri:build`.

To go back to the official registry, delete that file.

## Optional: Ollama (offline AI)

```bash
# https://ollama.com
ollama pull llama3.1
```

Then Settings → API Connections → Ollama preset (no key needed).

## Optional: Tor

Install `tor` from https://www.torproject.org — Omniverse shells out to it only when you enable Tor mode.

## Tests / lint

```bash
npm run typecheck && npm run lint && npm run test
```
