# Contributing

## Workflow

1. Fork + branch (`feat/...`, `fix/...`).
2. `npm install` → `npm run tauri:dev`.
3. Make changes with tests for core logic.
4. `npm run typecheck && npm run lint && npm run test` must pass.
5. Open a PR with screenshots for UI changes.

## Code style

- TypeScript everywhere, strict mode.
- Zustand stores in `src/stores/`, services in `src/services/`, providers in `src/providers/`.
- Never log secrets. Never add telemetry.
- UI: Tailwind utilities + CSS variables (`src/index.css`). RTL-safe (use logical properties).

## Tests

Vitest: `src/**/*.test.ts`. Cover translation fallback, connectors, privacy settings, market parsing.

## Security

- Follow [SECURITY.md](./SECURITY.md). Report vulns privately.
- No `eval`, no disabled TLS, no plaintext secrets.
