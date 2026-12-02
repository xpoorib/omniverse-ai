import { useEffect, useState } from "react";
import { useAppStore, type Section } from "../stores/appStore";
import { BUILTIN_TOOLS } from "../services/tools";

const ACTIONS: { label: string; section: Section; keywords: string }[] = [
  { label: "Go to AI Chat", section: "chat", keywords: "chat ai message" },
  { label: "Go to Translation", section: "translate", keywords: "translate language" },
  { label: "Go to Secure Browser", section: "browser", keywords: "browser privacy tor" },
  { label: "Go to Profiles", section: "profiles", keywords: "profile chrome edge" },
  { label: "Go to Search", section: "search", keywords: "search google bing" },
  { label: "Go to Markets", section: "markets", keywords: "gold dollar bitcoin market" },
  { label: "Go to Leaderboards", section: "leaderboard", keywords: "leaderboard benchmark arena" },
  { label: "Go to Tools", section: "tools", keywords: "tools password converter" },
  { label: "Go to Settings", section: "settings", keywords: "settings api key" },
  { label: "Go to Privacy & Security", section: "privacy", keywords: "privacy security tor" },
];

export default function CommandPalette() {
  const { commandOpen, setCommandOpen, setSection } = useAppStore();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(!useAppStore.getState().commandOpen);
      }
      if (e.key === "Escape") setCommandOpen(false);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [setCommandOpen]);

  if (!commandOpen) return null;
  const ql = q.toLowerCase();
  const items = [
    ...ACTIONS.filter((a) => a.label.toLowerCase().includes(ql) || a.keywords.includes(ql)).map((a) => ({ label: a.label, run: () => setSection(a.section) })),
    ...BUILTIN_TOOLS.filter((t) => t.name.toLowerCase().includes(ql)).map((t) => ({ label: `Tool: ${t.name}`, run: () => setSection("tools") })),
  ].slice(0, 10);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 grid place-items-start justify-center pt-24" onClick={() => setCommandOpen(false)}>
      <div className="w-full max-w-lg bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <input
          autoFocus
          value={q}
          onChange={(e) => { setQ(e.target.value); setIdx(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, items.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
            if (e.key === "Enter" && items[idx]) { items[idx].run(); setCommandOpen(false); }
          }}
          placeholder="Type a command or search tools… (Ctrl+K)"
          className="w-full px-4 py-3 bg-transparent outline-none border-b border-border"
        />
        <div className="max-h-80 overflow-y-auto p-1">
          {items.length === 0 && <div className="px-4 py-6 text-sm text-muted text-center">No results</div>}
          {items.map((it, i) => (
            <button
              key={it.label}
              onMouseEnter={() => setIdx(i)}
              onClick={() => { it.run(); setCommandOpen(false); }}
              className={`w-full text-start px-3 py-2 rounded-lg text-sm ${i === idx ? "bg-accent text-white" : "hover:bg-hover"}`}
            >
              {it.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
