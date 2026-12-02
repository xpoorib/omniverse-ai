import { useState } from "react";
import { Plus, Trash2, Pencil, Check, X, Download, Upload } from "lucide-react";
import { useChatStore } from "../stores/chatStore";
import { useAppStore } from "../stores/appStore";
import { PROVIDER_PRESETS } from "../providers";
import { Button, Card, Input, Select, Toggle } from "../components/ui";
import { downloadJson } from "../lib/utils";
import type { ApiConnection, ProviderKind } from "../types";

export default function Settings() {
  const { connections, addConnection, updateConnection, removeConnection, testConnection, exportAll, importAll } = useChatStore();
  const { settings, updateSettings, setTheme, showToast } = useAppStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", kind: "openai-compatible" as ProviderKind, baseUrl: "", model: "", apiKey: "" });
  const [testing, setTesting] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<Record<string, string>>({});

  const applyPreset = (label: string) => {
    const p = PROVIDER_PRESETS.find((x) => x.label === label);
    if (p) setForm({ name: p.label, kind: p.kind, baseUrl: p.baseUrl, model: p.model, apiKey: "" });
  };

  const saveNew = async () => {
    if (!form.name.trim() || !form.baseUrl.trim() || !form.model.trim()) { showToast("Name, base URL, and model are required"); return; }
    await addConnection({ name: form.name.trim(), kind: form.kind, baseUrl: form.baseUrl.trim(), model: form.model.trim(), enabled: true }, form.apiKey);
    setForm({ name: "", kind: "openai-compatible", baseUrl: "", model: "", apiKey: "" });
    showToast("Connection saved (key in OS keychain)");
  };

  const doTest = async (id: string) => {
    setTesting(id);
    const r = await testConnection(id);
    setTestResult({ ...testResult, [id]: `${r.ok ? "✓" : "✗"} ${r.message}${r.latencyMs ? ` (${r.latencyMs}ms)` : ""}` });
    setTesting(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <h2 className="font-semibold mb-3">Appearance & Language</h2>
        <div className="flex flex-wrap gap-3 items-center">
          <label className="text-sm">Theme
            <Select value={settings.theme} onChange={(e) => void setTheme(e.target.value as "dark" | "light" | "system")} className="ms-2">
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System</option>
            </Select>
          </label>
          <label className="text-sm">Language
            <Select value={settings.language} onChange={(e) => void updateSettings({ language: e.target.value as "en" | "fa", dir: e.target.value === "fa" ? "rtl" : "ltr" })} className="ms-2">
              <option value="en">English</option>
              <option value="fa">فارسی (Persian)</option>
            </Select>
          </label>
          <Toggle checked={settings.offlineMode} onChange={(v) => void updateSettings({ offlineMode: v })} label="Offline mode (block all network)" />
          <Toggle checked={settings.telemetryOptIn} onChange={(v) => void updateSettings({ telemetryOptIn: v })} label="Telemetry (off by default — zero telemetry policy)" />
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold mb-1">API Connections</h2>
        <p className="text-xs text-muted mb-3">Keys are stored in your OS keychain (never in plaintext config). Add, edit, test, or remove connections below.</p>

        <div className="flex flex-wrap gap-2 mb-3">
          <Select value="" onChange={(e) => applyPreset(e.target.value)}>
            <option value="">Load preset…</option>
            {PROVIDER_PRESETS.map((p) => <option key={p.label}>{p.label}</option>)}
          </Select>
        </div>

        <div className="grid sm:grid-cols-2 gap-2 mb-3">
          <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as ProviderKind })}>
            <option value="openai-compatible">OpenAI-compatible</option>
            <option value="anthropic-compatible">Anthropic-compatible</option>
            <option value="gemini-compatible">Google Gemini</option>
            <option value="ollama">Ollama (local)</option>
            <option value="custom-http">Custom HTTP</option>
          </Select>
          <Input placeholder="Base URL (https://…)" value={form.baseUrl} onChange={(e) => setForm({ ...form, baseUrl: e.target.value })} />
          <Input placeholder="Model (e.g. gpt-4o-mini)" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
          <Input placeholder="API key (stored in keychain)" type="password" value={form.apiKey} onChange={(e) => setForm({ ...form, apiKey: e.target.value })} className="sm:col-span-2" />
        </div>
        <Button onClick={() => void saveNew()}><Plus size={16} className="inline" /> Add connection</Button>

        <div className="space-y-2 mt-4">
          {connections.map((c) => (
            <div key={c.id} className="border border-border rounded-xl p-3">
              {editing === c.id ? (
                <EditConnection conn={c} onDone={() => setEditing(null)} />
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex-1 min-w-40">
                    <div className="font-semibold text-sm">{c.name}</div>
                    <div className="text-xs text-muted">{c.kind} · {c.model} · {c.baseUrl}</div>
                  </div>
                  <Toggle checked={c.enabled} onChange={(v) => void updateConnection(c.id, { enabled: v })} label="" />
                  <Button variant="outline" onClick={() => void doTest(c.id)} disabled={testing === c.id}>{testing === c.id ? "Testing…" : "Test"}</Button>
                  <Button variant="ghost" onClick={() => setEditing(c.id)}><Pencil size={14} /></Button>
                  <Button variant="ghost" onClick={async () => { if (confirm(`Remove "${c.name}"? Its key will be deleted from the keychain.`)) await removeConnection(c.id); }}><Trash2 size={14} /></Button>
                </div>
              )}
              {testResult[c.id] && <div className={`text-xs mt-1 ${testResult[c.id].startsWith("✓") ? "text-emerald-400" : "text-red-400"}`}>{testResult[c.id]}</div>}
            </div>
          ))}
          {connections.length === 0 && <div className="text-sm text-muted">No connections yet. Ollama (local) needs no API key.</div>}
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold mb-2">Data</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => downloadJson("omniverse-backup.json", JSON.parse(exportAll()))}><Download size={14} className="inline" /> Export chats</Button>
          <Button variant="outline" onClick={async () => {
            const inp = document.createElement("input");
            inp.type = "file"; inp.accept = ".json";
            inp.onchange = async () => {
              const f = inp.files?.[0]; if (!f) return;
              try { await importAll(await f.text()); showToast("Imported"); } catch { showToast("Import failed"); }
            };
            inp.click();
          }}><Upload size={14} className="inline" /> Import chats</Button>
        </div>
        <p className="text-xs text-muted mt-2">API keys are never included in exports. They stay in your OS keychain.</p>
      </Card>
    </div>
  );
}

function EditConnection({ conn, onDone }: { conn: ApiConnection; onDone: () => void }) {
  const { updateConnection } = useChatStore();
  const { showToast } = useAppStore();
  const [f, setF] = useState({ name: conn.name, baseUrl: conn.baseUrl, model: conn.model, apiKey: "" });
  return (
    <div className="space-y-2">
      <Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <Input value={f.baseUrl} onChange={(e) => setF({ ...f, baseUrl: e.target.value })} />
      <Input value={f.model} onChange={(e) => setF({ ...f, model: e.target.value })} />
      <Input placeholder="New API key (leave blank to keep)" type="password" value={f.apiKey} onChange={(e) => setF({ ...f, apiKey: e.target.value })} />
      <div className="flex gap-2">
        <Button onClick={async () => { await updateConnection(conn.id, { name: f.name, baseUrl: f.baseUrl, model: f.model }, f.apiKey || undefined); showToast("Saved"); onDone(); }}><Check size={14} className="inline" /> Save</Button>
        <Button variant="ghost" onClick={onDone}><X size={14} className="inline" /> Cancel</Button>
      </div>
    </div>
  );
}
