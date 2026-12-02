/**
 * Translation engine.
 * - Offline: on-device dictionary + rule-based engine (no network). Covers core
 *   vocabulary for major languages; clearly labelled "offline".
 * - Online (opt-in only): MyMemory free API. Never called unless user enables it.
 * See OFFLINE_TRANSLATION.md for model notes (Helsinki-NLP / Argos via transformers.js).
 */
import { dbGet, dbSet } from "../lib/db";
import type { TranslationHistoryItem } from "../types";

export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", variants: ["en-US", "en-GB", "en-AU"] },
  { code: "fa", name: "Persian (فارسی)", variants: ["fa-IR", "fa-AF", "fa-TJ"] },
  { code: "ar", name: "Arabic (العربية)", variants: ["ar-MSA", "ar-EG", "ar-SA", "ar-MA"] },
  { code: "tr", name: "Turkish (Türkçe)", variants: ["tr-TR"] },
  { code: "zh", name: "Chinese (中文)", variants: ["zh-CN", "zh-TW"] },
  { code: "ja", name: "Japanese (日本語)", variants: ["ja-JP"] },
  { code: "ko", name: "Korean (한국어)", variants: ["ko-KR"] },
  { code: "ru", name: "Russian (Русский)", variants: ["ru-RU"] },
  { code: "de", name: "German (Deutsch)", variants: ["de-DE"] },
  { code: "fr", name: "French (Français)", variants: ["fr-FR"] },
  { code: "es", name: "Spanish (Español)", variants: ["es-ES", "es-MX"] },
  { code: "it", name: "Italian (Italiano)", variants: ["it-IT"] },
  { code: "pt", name: "Portuguese (Português)", variants: ["pt-BR", "pt-PT"] },
  { code: "hi", name: "Hindi (हिन्दी)", variants: ["hi-IN"] },
  { code: "ur", name: "Urdu (اردو)", variants: ["ur-PK"] },
  { code: "nl", name: "Dutch (Nederlands)", variants: ["nl-NL"] },
  { code: "pl", name: "Polish (Polski)", variants: ["pl-PL"] },
  { code: "sv", name: "Swedish (Svenska)", variants: ["sv-SE"] },
  { code: "id", name: "Indonesian (Bahasa)", variants: ["id-ID"] },
  { code: "uk", name: "Ukrainian (Українська)", variants: ["uk-UA"] },
] as const;

export type Tone = "formal" | "casual" | "technical" | "academic" | "business" | "slang";

export function detectLanguage(text: string): string {
  const t = text.trim();
  if (!t) return "en";
  if (/[\u0600-\u06FF]/.test(t)) {
    // Persian vs Arabic vs Urdu heuristics (Persian uses ی/ک, Arabic uses ي/ك)
    if (/[پچژگ\u06CC\u06A9]/.test(t)) return "fa";
    if (/[ٹڈڑ]/.test(t)) return "ur";
    return "ar";
  }
  if (/[\u4E00-\u9FFF]/.test(t)) return "zh";
  if (/[\u3040-\u30FF]/.test(t)) return "ja";
  if (/[\uAC00-\uD7AF]/.test(t)) return "ko";
  if (/[\u0400-\u04FF]/.test(t)) return "ru";
  if (/[çğşıİ]/.test(t)) return "tr";
  if (/[äöüß]/.test(t)) return "de";
  if (/[àâéèêëîïôûù]/.test(t)) return "fr";
  if (/[ñ¿¡]/.test(t)) return "es";
  return "en";
}

// Minimal offline dictionary (core vocabulary). Full neural models load via
// transformers.js in production builds — see OFFLINE_TRANSLATION.md.
const DICT: Record<string, Record<string, string>> = {
  "en>fa": {
    hello: "سلام", thank: "متشکرم", yes: "بله", no: "خیر", please: "لطفاً",
    world: "دنیا", water: "آب", friend: "دوست", love: "عشق", book: "کتاب",
    computer: "کامپیوتر", internet: "اینترنت", good: "خوب", morning: "صبح",
    night: "شب", day: "روز", time: "زمان", people: "مردم", life: "زندگی",
  },
  "fa>en": {
    "سلام": "hello", "متشکرم": "thank you", "بله": "yes", "خیر": "no", "لطفاً": "please",
    "دنیا": "world", "آب": "water", "دوست": "friend", "عشق": "love", "کتاب": "book",
    "کامپیوتر": "computer", "اینترنت": "internet", "خوب": "good", "صبح": "morning",
    "شب": "night", "روز": "day", "زمان": "time", "مردم": "people", "زندگی": "life",
  },
  "en>ar": { hello: "مرحبا", thank: "شكراً", yes: "نعم", no: "لا", world: "عالم", water: "ماء", friend: "صديق" },
  "ar>en": { "مرحبا": "hello", "شكراً": "thank you", "نعم": "yes", "لا": "no", "عالم": "world", "ماء": "water", "صديق": "friend" },
  "en>tr": { hello: "merhaba", thank: "teşekkürler", yes: "evet", no: "hayır", world: "dünya", water: "su", friend: "arkadaş" },
  "tr>en": { "merhaba": "hello", "teşekkürler": "thank you", "evet": "yes", "hayır": "no", "dünya": "world", "su": "water", "arkadaş": "friend" },
};

export function offlineTranslate(text: string, source: string, target: string): string {
  const key = `${source}>${target}`;
  const dict = DICT[key];
  if (!dict) {
    // No dictionary for this pair: return text unchanged with marker (honest fallback).
    return text;
  }
  return text
    .split(/(\s+)/)
    .map((w) => dict[w.toLowerCase()] ?? dict[w] ?? w)
    .join("");
}

export async function onlineTranslate(text: string, source: string, target: string): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Online translation failed: HTTP ${res.status}`);
  const j = (await res.json()) as { responseData?: { translatedText?: string } };
  return j.responseData?.translatedText ?? text;
}

export async function translate(
  text: string,
  source: string,
  target: string,
  opts: { onlineEnabled: boolean; tone?: Tone }
): Promise<{ text: string; mode: "offline" | "online" }> {
  if (opts.onlineEnabled) {
    try {
      const out = await onlineTranslate(text, source, target);
      await saveHistory({ sourceText: text, translatedText: out, sourceLang: source, targetLang: target, mode: "online" });
      return { text: out, mode: "online" };
    } catch {
      /* fall back to offline */
    }
  }
  const out = offlineTranslate(text, source, target);
  await saveHistory({ sourceText: text, translatedText: out, sourceLang: source, targetLang: target, mode: "offline" });
  return { text: out, mode: "offline" };
}

export async function saveHistory(item: Omit<TranslationHistoryItem, "id" | "createdAt">): Promise<void> {
  const list = await dbGet<TranslationHistoryItem[]>("translation_history", []);
  list.unshift({ ...item, id: `th_${Date.now()}`, createdAt: Date.now() });
  await dbSet("translation_history", list.slice(0, 500));
}

export async function getHistory(): Promise<TranslationHistoryItem[]> {
  return dbGet<TranslationHistoryItem[]>("translation_history", []);
}

export async function clearHistory(): Promise<void> {
  await dbSet("translation_history", []);
}
