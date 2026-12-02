import type { SearchEngine } from "../types";

export const DEFAULT_ENGINES: SearchEngine[] = [
  { id: "google", name: "Google", urlTemplate: "https://www.google.com/search?q={q}", category: "web", isDefault: true, isPrivate: false },
  { id: "bing", name: "Bing", urlTemplate: "https://www.bing.com/search?q={q}", category: "web", isDefault: false, isPrivate: false },
  { id: "duckduckgo", name: "DuckDuckGo", urlTemplate: "https://duckduckgo.com/?q={q}", category: "web", isDefault: false, isPrivate: true },
  { id: "brave", name: "Brave Search", urlTemplate: "https://search.brave.com/search?q={q}", category: "web", isDefault: false, isPrivate: true },
  { id: "startpage", name: "Startpage", urlTemplate: "https://www.startpage.com/sp/search?query={q}", category: "web", isDefault: false, isPrivate: true },
  { id: "mojeek", name: "Mojeek", urlTemplate: "https://www.mojeek.com/search?q={q}", category: "web", isDefault: false, isPrivate: true },
  { id: "wikipedia", name: "Wikipedia", urlTemplate: "https://en.wikipedia.org/w/index.php?search={q}", category: "academic", isDefault: false, isPrivate: true },
  { id: "github", name: "GitHub", urlTemplate: "https://github.com/search?q={q}", category: "code", isDefault: false, isPrivate: false },
  { id: "stackoverflow", name: "Stack Overflow", urlTemplate: "https://stackoverflow.com/search?q={q}", category: "code", isDefault: false, isPrivate: false },
  { id: "youtube", name: "YouTube", urlTemplate: "https://www.youtube.com/results?search_query={q}", category: "videos", isDefault: false, isPrivate: false },
  { id: "searxng", name: "SearXNG (custom)", urlTemplate: "https://searx.example.com/search?q={q}", category: "web", isDefault: false, isPrivate: true, custom: true },
];

export function buildSearchUrl(engine: SearchEngine, query: string): string {
  return engine.urlTemplate.replace("{q}", encodeURIComponent(query));
}

export function isValidTemplate(t: string): boolean {
  return /^https?:\/\/.+\{q\}/.test(t);
}
