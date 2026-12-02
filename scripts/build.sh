#!/usr/bin/env bash
# Omniverse AI — build helper
set -euo pipefail
cd "$(dirname "$0")/.."
echo "==> Typecheck"
npm run typecheck
echo "==> Tests"
npm run test
echo "==> Frontend build"
npm run build
echo "==> Tauri bundle"
npm run tauri:build
echo "Done. Bundles in src-tauri/target/release/bundle/"
