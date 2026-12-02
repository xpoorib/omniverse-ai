// ── Omniverse AI — Core Types ──────────────────────────────────────────────

export type Theme = "dark" | "light" | "system";
export type Language = "en" | "fa";
export type ProviderKind =
  | "openai-compatible"
  | "anthropic-compatible"
  | "gemini-compatible"
  | "ollama"
  | "custom-http";

export interface ApiConnection {
  id: string;
  name: string;
  kind: ProviderKind;
  baseUrl: string;
  model: string;
  /** Never persisted in plaintext — stored in OS keychain / encrypted vault */
  apiKeyRef: string;
  enabled: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ChatMessage {
  id: string;
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  createdAt: number;
  model?: string;
  tokensUsed?: number;
  attachments?: Attachment[];
}

export interface Attachment {
  id: string;
  name: string;
  mime: string;
  size: number;
  dataUrl?: string; // only for images; never logged
}

export interface Conversation {
  id: string;
  title: string;
  folderId: string | null;
  pinned: boolean;
  connectionId: string | null;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface Folder {
  id: string;
  name: string;
  createdAt: number;
}

export interface BrowserProfile {
  id: string;
  name: string;
  kind: "work" | "personal" | "testing" | "shopping" | "social" | "dev" | "custom";
  color: string;
  icon: string;
  isDefault: boolean;
  createdAt: number;
  /** Path to Chromium/Edge user-data dir if imported */
  importedPath?: string;
  importedFrom?: "chrome" | "chromium" | "edge";
}

export interface PrivacySettings {
  trackerBlocking: boolean;
  adBlocking: boolean;
  fingerprintResistance: boolean;
  httpsOnly: boolean;
  dnsOverHttps: boolean;
  dnsProvider: string;
  firstPartyIsolation: boolean;
  torMode: boolean;
  torEnabled: boolean;
  proxyEnabled: boolean;
  proxyUrl: string;
  webrtcProtection: boolean;
  cookieBlocking: "all" | "third-party" | "none";
  privateWindow: boolean;
}

export interface SearchEngine {
  id: string;
  name: string;
  urlTemplate: string; // must contain {q}
  category: string;
  isDefault: boolean;
  isPrivate: boolean;
  custom?: boolean;
}

export interface MarketQuote {
  symbol: string;
  name: string;
  price: number;
  currency: string;
  change24h: number; // percent
  high24h?: number;
  low24h?: number;
  source: string;
  updatedAt: number;
  delayed: boolean;
}

export interface LeaderboardEntry {
  model: string;
  provider: string;
  score: number;
  benchmark: string;
  source: string;
  sourceUrl: string;
  updatedAt: string;
  modality: string;
  license: string;
  openWeight: boolean;
  contextLength?: number;
  pricePerM?: number;
  languages?: string[];
}

export interface TranslationHistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  mode: "offline" | "online";
  createdAt: number;
}

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  permissions: string[];
  entry: string;
}

export interface ToolDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  permissions: string[];
  category: string;
}

export interface AppSettings {
  theme: Theme;
  language: Language;
  dir: "ltr" | "rtl";
  defaultConnectionId: string | null;
  defaultProfileId: string | null;
  defaultSearchEngineId: string;
  localCurrency: string;
  region: string;
  telemetryOptIn: boolean;
  onboardingDone: boolean;
  offlineMode: boolean;
}

export interface ConnectionTestResult {
  ok: boolean;
  latencyMs?: number;
  message: string;
  models?: string[];
}
