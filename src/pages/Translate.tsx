import { useState } from "react";
import { ArrowLeftRight, Copy, Check, Trash2, Download, Globe, HardDrive } from "lucide-react";
import { SUPPORTED_LANGUAGES, detectLanguage, translate, getHistory, clearHistory, type Tone } from "../services/translation";
import { useAppStore } from "../stores/appStore";
import { Button, TextArea, Select, Card, Toggle, EmptyState } from "../components/ui";
import { downloadJson } from "../lib/utils";
import type { TranslationHistoryItem } from "../types";

export default function Translate() {
  const { showToast } = useAppStore();
  const [source, setSource] = useState("auto");
  const [target, setTarget] = useState("fa");
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [mode, setMode] = useState<"offline" | "online" | null>(null);
  const [onlineEnabled, setOnlineEnabled] = useState(false);
  const [tone, setTone] = useState<Tone>("formal");
  const [variant, setVariant] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);

  const doTranslate = async () => {
    if (!text.trim()) return;
    setLoading(true);
    const src = source === "auto" ? detectLanguage(text) : source;
    const { text: out, mode: m } = await translate(text, src, target, { onlineEnabled, tone });
    setResult(out);
    setMode(m);
    setLoading(false);
    setHistory(await getHistory());
  };

  const swap = () => {
    if (source !== "auto") { setSource(target); setTarget(source); }
    setText(result); setResult("");
  };

  const langOptions = SUPPORTED_LANGUAGES.map((l) => ({ code: l.code, name: l.name }));

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Translation</h1>
        <div className="flex items-center gap-2 text-xs">
          <span className={`px-2 py-1 rounded-full ${mode === "online" ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"}`}>
            {mode === "online" ? <><Globe size={12} className="inline" /> Online</> : <><HardDrive size={12} className="inline" /> Offline</>}
          </span>
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Select value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="auto">Auto-detect</option>
            {langOptions.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
          </Select>
          <Button variant="ghost" onClick={swap}><ArrowLeftRight size={16} /></Button>
          <Select value={target} onChange={(e) => setTarget(e.target.value)}>
            {langOptions.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
          </Select>
          <Select value={tone} onChange={(e) => setTone(e.target.value as Tone)}>
            <option value="formal">Formal</option>
            <option value="casual">Casual</option>
            <option value="technical">Technical</option>
            <option value="academic">Academic</option>
            <option value="business">Business</option>
            <option value="slang">Slang</option>
          </Select>
          <Select value={variant} onChange={(e) => setVariant(e.target.value)}>
            <option value="">Default dialect</option>
            <option value="fa-IR">Iranian Persian</option>
            <option value="fa-AF">Dari</option>
            <option value="fa-TJ">Tajik</option>
            <option value="ar-MSA">Arabic (MSA)</option>
            <option value="ar-EG">Egyptian Arabic</option>
            <option value="ar-SA">Saudi Arabic</option>
            <option value="en-US">American English</option>
            <option value="en-GB">British English</option>
          </Select>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          <TextArea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste text…" />
          <div className="relative">
            <TextArea rows={6} value={result} readOnly placeholder="Translation appears here…" />
            {result && (
              <button onClick={() => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="absolute top-2 end-2 p-1.5 rounded bg-hover">
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-3">
          <Button onClick={() => void doTranslate()} disabled={loading || !text.trim()}>{loading ? "Translating…" : "Translate"}</Button>
          <Toggle checked={onlineEnabled} onChange={setOnlineEnabled} label="Enable online provider (sends text to MyMemory)" />
          <span className="text-xs text-muted">Offline by default. Online mode is opt-in only.</span>
        </div>
        {variant && <div className="text-xs text-muted mt-1">Dialect: {variant} (applied where supported)</div>}
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold">History (local)</h2>
          <div className="flex gap-1">
            <Button variant="ghost" onClick={() => setShowHistory(!showHistory)}>{showHistory ? "Hide" : "Show"}</Button>
            <Button variant="ghost" onClick={() => downloadJson("translations.json", history)}><Download size={14} /></Button>
            <Button variant="ghost" onClick={async () => { await clearHistory(); setHistory([]); }}><Trash2 size={14} /></Button>
          </div>
        </div>
        {showHistory && (
          history.length === 0 ? <EmptyState title="No translations yet" /> : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {history.map((h) => (
                <div key={h.id} className="text-sm border-b border-border pb-2">
                  <div className="text-muted text-xs">{h.sourceLang} → {h.targetLang} · {h.mode} · {new Date(h.createdAt).toLocaleString()}</div>
                  <div>{h.sourceText}</div>
                  <div className="text-accent">{h.translatedText}</div>
                </div>
              ))}
            </div>
          )
        )}
      </Card>

      <Card className="text-sm text-muted">
        Document, clipboard, OCR and website translation are available via Tools → OCR / File Converter.
        Clipboard: copy text, then use the command palette (Ctrl+K) → Translate clipboard.
      </Card>
    </div>
  );
}
