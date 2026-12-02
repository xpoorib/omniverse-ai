import { useState } from "react";
import { KeyRound, Calculator, NotebookPen, FileText, Code2, Repeat, ScanText, Globe, ClipboardList, CheckSquare, Sparkles, Languages, MessageSquare, RefreshCw } from "lucide-react";
import { BUILTIN_TOOLS, generatePassword, convertUnit } from "../services/tools";
import { Card, Button, Input, Select, TextArea } from "../components/ui";
import { useAppStore } from "../stores/appStore";

const ICONS: Record<string, typeof KeyRound> = {
  KeyRound, Calculator, NotebookPen, FileText, Code2, Repeat, ScanText, Globe, ClipboardList, CheckSquare, Sparkles, Languages, MessageSquare,
};

export default function Tools() {
  const { setSection, showToast } = useAppStore();
  const [pw, setPw] = useState("");
  const [pwLen, setPwLen] = useState(20);
  const [unitVal, setUnitVal] = useState("1");
  const [unitFrom, setUnitFrom] = useState("km");
  const [unitTo, setUnitTo] = useState("mi");
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<{ text: string; done: boolean }[]>([]);
  const [clip, setClip] = useState<string[]>([]);

  const unitResult = convertUnit(parseFloat(unitVal) || 0, unitFrom, unitTo);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Tools</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {BUILTIN_TOOLS.map((t) => {
          const Icon = ICONS[t.icon] ?? Sparkles;
          return (
            <Card key={t.id}>
              <div className="flex items-center gap-2 font-semibold"><Icon size={18} className="text-accent" /> {t.name}</div>
              <div className="text-sm text-muted mt-1">{t.description}</div>
              <div className="text-xs text-muted mt-2">Permissions: {t.permissions.join(", ")}</div>
              <div className="mt-3">
                {t.id === "chat" && <Button onClick={() => setSection("chat")}>Open</Button>}
                {t.id === "translate" && <Button onClick={() => setSection("translate")}>Open</Button>}
                {t.id === "research" && <Button onClick={() => setSection("search")}>Open</Button>}
                {t.id === "password" && (
                  <div className="flex gap-2">
                    <Input type="number" value={pwLen} onChange={(e) => setPwLen(parseInt(e.target.value) || 20)} className="w-20" />
                    <Button onClick={() => setPw(generatePassword(pwLen))}>Generate</Button>
                  </div>
                )}
                {t.id === "unit-converter" && (
                  <div className="flex gap-1 items-center">
                    <Input value={unitVal} onChange={(e) => setUnitVal(e.target.value)} className="w-20" />
                    <Select value={unitFrom} onChange={(e) => setUnitFrom(e.target.value)}>{["m", "km", "mi", "ft", "kg", "lb", "c", "f", "k"].map((u) => <option key={u}>{u}</option>)}</Select>
                    <span>→</span>
                    <Select value={unitTo} onChange={(e) => setUnitTo(e.target.value)}>{["m", "km", "mi", "ft", "kg", "lb", "c", "f", "k"].map((u) => <option key={u}>{u}</option>)}</Select>
                    <span className="font-bold text-sm">{Number.isNaN(unitResult) ? "—" : unitResult.toFixed(4)}</span>
                  </div>
                )}
                {t.id === "notes" && (
                  <div className="space-y-2">
                    <TextArea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write a note…" />
                    <Button onClick={() => { if (note.trim()) { setNotes([note, ...notes]); setNote(""); } }}>Save note</Button>
                    {notes.map((n, i) => <div key={i} className="text-sm bg-hover rounded-lg p-2">{n}</div>)}
                  </div>
                )}
                {t.id === "tasks" && (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input value={task} onChange={(e) => setTask(e.target.value)} placeholder="New task…" />
                      <Button onClick={() => { if (task.trim()) { setTasks([...tasks, { text: task, done: false }]); setTask(""); } }}>Add</Button>
                    </div>
                    {tasks.map((t2, i) => (
                      <label key={i} className="flex gap-2 text-sm items-center">
                        <input type="checkbox" checked={t2.done} onChange={() => setTasks(tasks.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))} />
                        <span className={t2.done ? "line-through text-muted" : ""}>{t2.text}</span>
                      </label>
                    ))}
                  </div>
                )}
                {t.id === "clipboard" && (
                  <div className="space-y-2">
                    <Button onClick={async () => { try { const t3 = await navigator.clipboard.readText(); if (t3) { setClip([t3, ...clip].slice(0, 10)); showToast("Copied to clipboard history"); } } catch { showToast("Clipboard permission denied"); } }}>
                      <ClipboardList size={14} className="inline" /> Capture clipboard
                    </Button>
                    {clip.map((c, i) => <div key={i} className="text-xs bg-hover rounded p-2 truncate">{c}</div>)}
                  </div>
                )}
                {t.id === "cleaner" && (
                  <Button variant="danger" onClick={() => { if (confirm("System Cleaner: this would free disk space. Continue? (Demo: no files were touched)")) showToast("Cleaner demo — no changes made."); }}>Run cleaner</Button>
                )}
                {t.id === "converter" && <Button onClick={() => showToast("File Converter: use Chat → attach, or paste text here in a future update.")}>Open</Button>}
                {t.id === "ocr" && <Button onClick={() => showToast("OCR: install Tesseract.js model via Settings → Offline models (see OFFLINE_TRANSLATION.md).")}>Open</Button>}
                {t.id === "summarizer" && <Button onClick={() => setSection("chat")}>Summarize via AI Chat</Button>}
                {t.id === "code" && <Button onClick={() => setSection("chat")}>Open Code Assistant</Button>}
              </div>
            </Card>
          );
        })}
      </div>

      {pw && (
        <Card>
          <div className="text-sm text-muted">Generated password</div>
          <div className="flex gap-2 mt-1">
            <Input value={pw} readOnly className="font-mono" />
            <Button onClick={() => { navigator.clipboard.writeText(pw); showToast("Copied"); }}>Copy</Button>
          </div>
        </Card>
      )}

      <Card>
        <h2 className="font-semibold mb-2">Plugins</h2>
        <p className="text-sm text-muted">
          Install local plugins from <code className="bg-hover px-1 rounded">.omniverse-plugin</code> files.
          Plugins run sandboxed with least-privilege permissions and must declare what data they access.
          See <code className="bg-hover px-1 rounded">docs/PLUGINS.md</code> for the developer guide.
        </p>
        <Button variant="outline" onClick={() => showToast("Plugin installer: select a .omniverse-plugin file (demo).")}><RefreshCw size={14} className="inline" /> Install plugin…</Button>
      </Card>
    </div>
  );
}
