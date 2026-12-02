import type { ToolDef } from "../types";

export const BUILTIN_TOOLS: ToolDef[] = [
  { id: "chat", name: "AI Chat", description: "Universal AI chat with any provider", icon: "MessageSquare", permissions: ["network (only when you send a message)"], category: "AI" },
  { id: "translate", name: "Translation", description: "Offline-first translation, 20+ languages", icon: "Languages", permissions: ["local files only (offline mode)"], category: "AI" },
  { id: "notes", name: "Notes & Knowledge Base", description: "Local markdown notes with search", icon: "NotebookPen", permissions: ["local files"], category: "Productivity" },
  { id: "summarizer", name: "Document Summarizer", description: "Summarize text/documents via your AI provider", icon: "FileText", permissions: ["local files", "network (to your chosen AI provider)"], category: "AI" },
  { id: "code", name: "Code Assistant", description: "Code generation, review, and explanation", icon: "Code2", permissions: ["local files", "network (to your chosen AI provider)"], category: "AI" },
  { id: "converter", name: "File Converter", description: "Convert text, JSON, Markdown, and images", icon: "Repeat", permissions: ["local files"], category: "Utilities" },
  { id: "ocr", name: "OCR", description: "Extract text from images (Tesseract.js)", icon: "ScanText", permissions: ["local files"], category: "Utilities" },
  { id: "research", name: "Web Research", description: "Search + summarize web sources", icon: "Globe", permissions: ["network (search engines)"], category: "AI" },
  { id: "password", name: "Password Generator", description: "Cryptographically secure passwords", icon: "KeyRound", permissions: ["none — fully local"], category: "Security" },
  { id: "unit-converter", name: "Unit & Currency Converter", description: "Units + live FX rates", icon: "Calculator", permissions: ["network (FX rates, optional)"], category: "Utilities" },
  { id: "clipboard", name: "Clipboard Manager", description: "History of copied items (local only)", icon: "ClipboardList", permissions: ["clipboard (with prompt)"], category: "Productivity" },
  { id: "tasks", name: "Task Manager", description: "Local todo lists", icon: "CheckSquare", permissions: ["local files"], category: "Productivity" },
  { id: "cleaner", name: "System Cleaner", description: "Free disk space — always asks first", icon: "Sparkles", permissions: ["filesystem (with explicit confirmation)"], category: "Utilities" },
];

export function generatePassword(length = 20): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*";
  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join("");
}

export function convertUnit(value: number, from: string, to: string): number {
  const table: Record<string, number> = {
    m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.34, yd: 0.9144, ft: 0.3048, in: 0.0254,
    kg: 1, g: 0.001, lb: 0.453592, oz: 0.0283495, t: 1000,
    s: 1, min: 60, h: 3600, day: 86400,
    l: 1, ml: 0.001, gal: 3.78541,
    c: 1, f: 1, k: 1,
  };
  if (from === "c" && to === "f") return (value * 9) / 5 + 32;
  if (from === "f" && to === "c") return ((value - 32) * 5) / 9;
  if (from === "c" && to === "k") return value + 273.15;
  if (from === "k" && to === "c") return value - 273.15;
  if (from === "f" && to === "k") return ((value - 32) * 5) / 9 + 273.15;
  if (from === "k" && to === "f") return ((value - 273.15) * 9) / 5 + 32;
  if (table[from] === undefined || table[to] === undefined) return NaN;
  return (value * table[from]) / table[to];
}
