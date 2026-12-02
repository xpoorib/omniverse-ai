# Offline Translation

## Design

- **Default: offline.** The built-in engine (`src/services/translation.ts`) uses an on-device dictionary + rule-based engine — zero network.
- **Online: opt-in only.** MyMemory free API, enabled per-session in the Translation UI. The UI badge shows **Offline** vs **Online** at all times.
- **History** is stored locally (SQLite) with search + JSON export. Never uploaded.

## Neural models (production upgrade)

For full neural quality, load Helsinki-NLP / Argos models via Transformers.js:

```ts
// Future: lazy-load per language pair, cached in app data dir
import { pipeline } from "@huggingface/transformers";
const translator = await pipeline("translation", "Helsinki-NLP/opus-mt-en-fa");
```

Model files are downloaded **once** (with user consent) and cached locally. See `src/services/translation.ts` for the integration point.

## Dialects

- Persian: `fa-IR` (Iranian), `fa-AF` (Dari), `fa-TJ` (Tajik)
- Arabic: `ar-MSA`, `ar-EG`, `ar-SA`, `ar-MA`
- English: `en-US`, `en-GB`, `en-AU`

Dialect selection is passed through to the engine; dictionary coverage varies by pair (honest fallback: unchanged text).

## OCR

Screenshot/image OCR uses Tesseract.js (WASM, fully offline). Install the language data via Tools → OCR.
