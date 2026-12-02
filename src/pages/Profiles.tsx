import { useState } from "react";
import { Plus, Trash2, Star, Download, FolderOpen, AlertTriangle } from "lucide-react";
import { useProfileStore } from "../stores/profileStore";
import { Button, Card, Input, Select, EmptyState } from "../components/ui";
import { useAppStore } from "../stores/appStore";
import { downloadJson } from "../lib/utils";
import type { BrowserProfile } from "../types";

const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#64748b"];

export default function Profiles() {
  const { profiles, createProfile, deleteProfile, setDefault, importProfile } = useProfileStore();
  const { showToast } = useAppStore();
  const [name, setName] = useState("");
  const [kind, setKind] = useState<BrowserProfile["kind"]>("personal");
  const [color, setColor] = useState(COLORS[0]);
  const [importPath, setImportPath] = useState("");
  const [importFrom, setImportFrom] = useState<"chrome" | "chromium" | "edge">("chrome");

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Browser Profiles</h1>
      <Card className="border-amber-500/40 bg-amber-500/5 text-sm flex gap-2">
        <AlertTriangle size={16} className="shrink-0 mt-0.5" />
        <span>Profiles keep cookies, history, and storage separate — they improve separation but <strong>do not guarantee anonymity</strong>. For strong privacy, use Secure Browser + Tor.</span>
      </Card>

      <Card>
        <h2 className="font-semibold mb-3">Create profile</h2>
        <div className="flex flex-wrap gap-2">
          <Input placeholder="Profile name (e.g. Work)" value={name} onChange={(e) => setName(e.target.value)} className="flex-1 min-w-40" />
          <Select value={kind} onChange={(e) => setKind(e.target.value as BrowserProfile["kind"])}>
            <option value="work">Work</option>
            <option value="personal">Personal</option>
            <option value="testing">Testing</option>
            <option value="shopping">Shopping</option>
            <option value="social">Social media</option>
            <option value="dev">Development</option>
            <option value="custom">Custom</option>
          </Select>
          <div className="flex gap-1 items-center">
            {COLORS.map((c) => (
              <button key={c} onClick={() => setColor(c)} className={`w-6 h-6 rounded-full ${color === c ? "ring-2 ring-white" : ""}`} style={{ background: c }} aria-label={c} />
            ))}
          </div>
          <Button onClick={async () => { if (!name.trim()) return; await createProfile(name.trim(), kind, color); setName(""); showToast("Profile created"); }}><Plus size={16} className="inline" /> Create</Button>
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 gap-3">
        {profiles.map((p) => (
          <Card key={p.id} className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl grid place-items-center text-white font-bold" style={{ background: p.color }}>{p.name[0]?.toUpperCase() ?? "?"}</div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold flex items-center gap-2">{p.name} {p.isDefault && <Star size={14} className="text-amber-400" />}</div>
              <div className="text-xs text-muted capitalize">{p.kind}{p.importedFrom ? ` · imported from ${p.importedFrom}` : ""}</div>
              {p.importedPath && <div className="text-xs text-muted truncate">{p.importedPath}</div>}
            </div>
            <div className="flex gap-1">
              {!p.isDefault && <Button variant="ghost" onClick={() => void setDefault(p.id)}>Default</Button>}
              <Button variant="ghost" onClick={() => downloadJson(`profile-${p.id}.json`, p)}><Download size={14} /></Button>
              <Button variant="ghost" onClick={async () => { if (confirm(`Securely delete profile "${p.name}"? This removes its local data.`)) { await deleteProfile(p.id); showToast("Profile deleted"); } }}><Trash2 size={14} /></Button>
            </div>
          </Card>
        ))}
        {profiles.length === 0 && <EmptyState title="No profiles yet" hint="Create your first isolated profile above." />}
      </div>

      <Card>
        <h2 className="font-semibold mb-2 flex items-center gap-2"><FolderOpen size={16} /> Import Chrome / Chromium / Edge profile</h2>
        <p className="text-xs text-muted mb-3">Point to an existing user-data directory. Omniverse launches it in an isolated container — it never modifies the original browser's files.</p>
        <div className="flex flex-wrap gap-2">
          <Select value={importFrom} onChange={(e) => setImportFrom(e.target.value as "chrome" | "chromium" | "edge")}>
            <option value="chrome">Google Chrome</option>
            <option value="chromium">Chromium</option>
            <option value="edge">Microsoft Edge</option>
          </Select>
          <Input placeholder="/path/to/user-data-dir" value={importPath} onChange={(e) => setImportPath(e.target.value)} className="flex-1 min-w-40" />
          <Button onClick={async () => { if (!importPath.trim()) return; await importProfile(importFrom, importPath.trim()); setImportPath(""); showToast("Profile imported"); }}>Import</Button>
        </div>
      </Card>
    </div>
  );
}
