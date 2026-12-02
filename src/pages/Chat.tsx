import { useEffect, useRef, useState } from "react";
import { Plus, Send, Pin, Trash2, FolderPlus, Search, Copy, Check, Paperclip, Download, Upload } from "lucide-react";
import { useChatStore } from "../stores/chatStore";
import { useAppStore } from "../stores/appStore";
import { Button, TextArea, Select, EmptyState, Input } from "../components/ui";
import Markdown from "../components/Markdown";
import { downloadText } from "../lib/utils";

export default function Chat() {
  const {
    connections, conversations, folders, activeId, streaming, status, errors,
    newConversation, setActive, sendMessage, deleteConversation, togglePin,
    renameConversation, addFolder, deleteFolder, exportAll, importAll,
  } = useChatStore();
  const { showToast } = useAppStore();
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const active = conversations.find((c) => c.id === activeId);
  const filtered = conversations.filter((c) => c.title.toLowerCase().includes(search.toLowerCase()));
  const pinned = filtered.filter((c) => c.pinned);
  const rest = filtered.filter((c) => !c.pinned);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [active?.messages.length, streaming[activeId ?? ""]]);

  const handleSend = async () => {
    if (!draft.trim() || !activeId) return;
    const text = draft;
    setDraft("");
    await sendMessage(activeId, text);
  };

  const handleImport = async (f: File) => {
    const text = await f.text();
    try { await importAll(text); showToast("Imported"); } catch { showToast("Import failed: invalid file"); }
  };

  if (connections.length === 0) {
    return (
      <div className="max-w-2xl mx-auto">
        <EmptyState title="No AI connection yet" hint="Add an API connection in Settings → API Connections to start chatting. Ollama works fully offline." />
        <div className="text-center mt-4">
          <Button onClick={() => useAppStore.getState().setSection("settings")}>Go to Settings</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-4 h-full min-h-0">
      {/* Conversation list */}
      <div className="w-64 shrink-0 hidden md:flex flex-col gap-2">
        <Button onClick={() => newConversation()}><Plus size={16} className="inline me-1" /> New chat</Button>
        <div className="relative">
          <Search size={14} className="absolute start-3 top-3 text-muted" />
          <Input placeholder="Search chats…" value={search} onChange={(e) => setSearch(e.target.value)} className="ps-9" />
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" onClick={() => { const n = prompt("Folder name:"); if (n) void addFolder(n); }}><FolderPlus size={14} /></Button>
          <Button variant="ghost" onClick={() => downloadText("omniverse-chats.json", exportAll(), "application/json")}><Download size={14} /></Button>
          <Button variant="ghost" onClick={() => fileRef.current?.click()}><Upload size={14} /></Button>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={(e) => e.target.files?.[0] && void handleImport(e.target.files[0])} />
        </div>
        <div className="flex-1 overflow-y-auto space-y-1">
          {folders.map((f) => (
            <div key={f.id} className="flex items-center justify-between px-2 py-1 text-xs text-muted">
              <span>📁 {f.name}</span>
              <button onClick={() => void deleteFolder(f.id)} className="hover:text-red-400"><Trash2 size={12} /></button>
            </div>
          ))}
          {[...pinned, ...rest].map((c) => (
            <div
              key={c.id}
              onClick={() => setActive(c.id)}
              className={`group flex items-center gap-1 px-2 py-2 rounded-lg cursor-pointer text-sm ${c.id === activeId ? "bg-accent text-white" : "hover:bg-hover"}`}
            >
              <span className="flex-1 truncate">{c.pinned ? "📌 " : ""}{c.title}</span>
              <button onClick={(e) => { e.stopPropagation(); void togglePin(c.id); }} className="opacity-0 group-hover:opacity-100"><Pin size={12} /></button>
              <button onClick={(e) => { e.stopPropagation(); const t = prompt("Rename:", c.title); if (t) void renameConversation(c.id, t); }} className="opacity-0 group-hover:opacity-100 text-xs">✎</button>
              <button onClick={(e) => { e.stopPropagation(); if (confirm("Delete this chat?")) void deleteConversation(c.id); }} className="opacity-0 group-hover:opacity-100"><Trash2 size={12} /></button>
            </div>
          ))}
          {filtered.length === 0 && <div className="text-xs text-muted text-center py-4">No chats</div>}
        </div>
      </div>

      {/* Main chat */}
      <div className="flex-1 flex flex-col min-w-0 bg-surface border border-border rounded-2xl overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
          <Select
            value={active?.connectionId ?? ""}
            onChange={(e) => {
              if (!active) return;
              const convs = useChatStore.getState().conversations.map((c) => (c.id === active.id ? { ...c, connectionId: e.target.value } : c));
              useChatStore.setState({ conversations: convs });
            }}
            className="text-sm"
          >
            {connections.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.model}</option>)}
          </Select>
          <span className="text-xs text-muted hidden sm:inline">{active?.messages.length ?? 0} messages</span>
          <div className="flex-1" />
          <Button variant="ghost" onClick={() => setShowSettings(!showSettings)}>⚙ Chat settings</Button>
        </div>

        {showSettings && active && (
          <div className="px-4 py-3 border-b border-border grid sm:grid-cols-3 gap-3 text-sm">
            <label>System prompt
              <Input value={active.systemPrompt} onChange={(e) => {
                const convs = useChatStore.getState().conversations.map((c) => (c.id === active.id ? { ...c, systemPrompt: e.target.value } : c));
                useChatStore.setState({ conversations: convs });
              }} placeholder="You are a helpful assistant…" />
            </label>
            <label>Temperature: {active.temperature}
              <input type="range" min={0} max={2} step={0.1} value={active.temperature} onChange={(e) => {
                const convs = useChatStore.getState().conversations.map((c) => (c.id === active.id ? { ...c, temperature: parseFloat(e.target.value) } : c));
                useChatStore.setState({ conversations: convs });
              }} className="w-full" />
            </label>
            <label>Max tokens
              <Input type="number" value={active.maxTokens} onChange={(e) => {
                const convs = useChatStore.getState().conversations.map((c) => (c.id === active.id ? { ...c, maxTokens: parseInt(e.target.value) || 2048 } : c));
                useChatStore.setState({ conversations: convs });
              }} />
            </label>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {!active && <EmptyState title="Select or create a chat" />}
          {active?.messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${m.role === "user" ? "bg-accent text-white" : "bg-hover"}`}>
                {m.role === "assistant" ? (
                  <div className="relative">
                    <Markdown content={m.content} />
                    <button
                      onClick={() => { navigator.clipboard.writeText(m.content); setCopied(m.id); setTimeout(() => setCopied(null), 1500); }}
                      className="absolute -top-1 -end-1 opacity-0 hover:opacity-100 group-hover:opacity-100 p-1"
                    >
                      {copied === m.id ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                    {m.tokensUsed && <div className="text-xs text-muted mt-2">{m.tokensUsed} tokens · {m.model}</div>}
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{m.content}</div>
                )}
              </div>
            </div>
          ))}
          {activeId && streaming[activeId] && (
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl px-4 py-3 text-sm bg-hover">
                <Markdown content={streaming[activeId]} />
                <span className="animate-pulse">▍</span>
              </div>
            </div>
          )}
          {activeId && status[activeId] === "loading" && !streaming[activeId] && (
            <div className="text-sm text-muted animate-pulse">Thinking…</div>
          )}
          {activeId && errors[activeId] && (
            <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{errors[activeId]}</div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="p-3 border-t border-border">
          <div className="flex gap-2 items-end">
            <Button variant="ghost" onClick={() => showToast("Attachments: image support depends on provider. Paste an image URL for now.")}><Paperclip size={18} /></Button>
            <TextArea
              rows={1}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void handleSend(); } }}
              placeholder="Message Omniverse AI… (Enter to send, Shift+Enter for newline)"
              className="flex-1"
            />
            <Button onClick={() => void handleSend()} disabled={!draft.trim()}><Send size={16} /></Button>
          </div>
          <div className="text-xs text-muted mt-1">AI can make mistakes. Verify important information. Chats are stored locally only.</div>
        </div>
      </div>
    </div>
  );
}
