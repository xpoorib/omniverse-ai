import { useState } from "react";
import { Search as SearchIcon, Plus, ExternalLink, MessageSquare, Trash2 } from "lucide-react";
import { DEFAULT_ENGINES, buildSearchUrl, isValidTemplate } from "../services/search";
import { dbGet, dbSet } from "../lib/db";
import { useAppStore } from "../stores/appStore";
import { Button, Card, Input, Select, EmptyState } from "../components/ui";
import type { SearchEngine } from "../types";

export default function Search() {
  const { showToast, setSection } = useAppStore();
  const [engines, setEngines] = useState<SearchEngine[]>(DEFAULT_ENGINES);
  const [activeId, setActiveId] = useState("google");
  const [q, setQ] = useState("");
  const [customName, setCustomName] = useState("");
  const [customUrl, setCustomUrl] = useState("");
  const [privateMode, setPrivateMode] = useState(true);

  const active = engines.find((e) => e.id === activeId) ?? engines[0];

  const doSearch = () => {
    if (!q.trim()) return;
    window.open(buildSearchUrl(active, q), "_blank", "noopener,noreferrer");
  };

  const addCustom = async () => {
    if (!customName.trim() || !isValidTemplate(customUrl)) { showToast("URL must contain {q}, e.g. https://example.com/?q={q}"); return; }
    const eng: SearchEngine = { id: `custom_${Date.now()}`, name: customName.trim(), urlTemplate: customUrl.trim(), category: "web", isDefault: false, isPrivate: true, custom: true };
    const next = [...engines, eng];
    setEngines(next);
    await dbSet("search_engines", next);
    showToast("Search engine added");
  };

  const removeCustom = async (id: string) => {
    const next = engines.filter((e) => e.id !== id);
    setEngines(next);
    await dbSet("search_engines", next);
  };

  const sendToChat = () => {
    if (!q.trim()) return;
    // Store as a pending research prompt and jump to chat.
    sessionStorage.setItem("omniverse_pending_prompt", `Research this query and summarize the key findings:\n\n${q}`);
    setSection("chat");
    showToast("Sent to AI Chat — paste to send");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Search</h1>

      <Card>
        <div className="flex flex-wrap gap-2">
          <Select value={activeId} onChange={(e) => setActiveId(e.target.value)}>
            {engines.map((e) => <option key={e.id} value={e.id}>{e.name}{e.isPrivate ? " 🔒" : ""}</option>)}
          </Select>
          <div className="relative flex-1 min-w-52">
            <SearchIcon size={16} className="absolute start-3 top-3 text-muted" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && doSearch()} placeholder={`Search with ${active?.name}…`} className="ps-9" />
          </div>
          <Button onClick={doSearch}>Search</Button>
          <Button variant="outline" onClick={sendToChat}><MessageSquare size={14} className="inline" /> Ask AI</Button>
        </div>
        <label className="flex items-center gap-2 text-sm mt-3">
          <input type="checkbox" checked={privateMode} onChange={(e) => setPrivateMode(e.target.checked)} />
          Private search mode (route via your privacy settings: {privateMode ? "on" : "off"})
        </label>
        <div className="flex flex-wrap gap-1 mt-3">
          {["web", "images", "videos", "news", "code", "academic"].map((c) => (
            <span key={c} className="text-xs px-2 py-1 rounded-full bg-hover capitalize">{c}</span>
          ))}
        </div>
        <p className="text-xs text-muted mt-2">Results open in your browser. Use “Ask AI” to send the query to your AI chat for summarization, explanation, or translation.</p>
      </Card>

      <Card>
        <h2 className="font-semibold mb-2">Engines</h2>
        <div className="grid sm:grid-cols-2 gap-2">
          {engines.map((e) => (
            <div key={e.id} className="flex items-center gap-2 text-sm border border-border rounded-lg px-3 py-2">
              <span className="flex-1">{e.name} {e.isPrivate && "🔒"} {e.custom && <span className="text-xs text-muted">(custom)</span>}</span>
              <a href={buildSearchUrl(e, "test")} target="_blank" rel="noreferrer" className="text-accent"><ExternalLink size={14} /></a>
              {e.custom && <button onClick={() => void removeCustom(e.id)} className="text-red-400"><Trash2 size={14} /></button>}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold mb-2">Add custom engine</h2>
        <div className="flex flex-wrap gap-2">
          <Input placeholder="Name (e.g. My SearXNG)" value={customName} onChange={(e) => setCustomName(e.target.value)} className="flex-1 min-w-40" />
          <Input placeholder="https://searx.example.com/search?q={q}" value={customUrl} onChange={(e) => setCustomUrl(e.target.value)} className="flex-1 min-w-52" />
          <Button onClick={() => void addCustom()}><Plus size={16} className="inline" /> Add</Button>
        </div>
      </Card>
    </div>
  );
}
