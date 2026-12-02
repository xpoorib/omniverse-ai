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
