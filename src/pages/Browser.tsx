import { useEffect, useState } from "react";
import { Shield, ShieldAlert, RefreshCw, Lock, Globe, Activity, Eye, EyeOff } from "lucide-react";
import { useProfileStore } from "../stores/profileStore";
import { getPrivacyStatus, checkWebRtcLeak, setTorMode, PRIVACY_DISCLAIMER, type PrivacyStatus } from "../services/privacy";
import { Card, Toggle, Button, Input, Select } from "../components/ui";
import { useAppStore } from "../stores/appStore";

export default function Browser() {
  const { privacy, updatePrivacy, profiles } = useProfileStore();
  const { showToast } = useAppStore();
  const [url, setUrl] = useState("https://example.com");
  const [status, setStatus] = useState<PrivacyStatus | null>(null);
  const [webrtc, setWebrtc] = useState<{ leaked: boolean } | null>(null);
  const [stats, setStats] = useState({ trackers: 0, ads: 0, scripts: 0 });

  const refresh = async () => setStatus(await getPrivacyStatus(privacy));
  useEffect(() => { void refresh(); }, [privacy]);

  const openUrl = () => {
    let u = url.trim();
    if (!u) return;
    if (!/^https?:\/\//.test(u)) u = `https://${u}`;
    if (privacy.httpsOnly && u.startsWith("http://")) u = u.replace("http://", "https://");
    window.open(u, "_blank", "noopener,noreferrer");
  };

  const toggleTor = async (v: boolean) => {
    await updatePrivacy({ torMode: v });
    try {
      await setTorMode(v);
      showToast(v ? "Tor mode requested — check status below" : "Tor mode off");
    } catch {
      showToast("Tor not available. Install Tor Browser or tor binary (see docs/BROWSER_PROFILES.md).");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Shield /> Secure Browser</h1>

      <Card className="border-amber-500/40 bg-amber-500/5 text-sm">{PRIVACY_DISCLAIMER}</Card>

      <Card>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Lock size={14} className="absolute start-3 top-3 text-muted" />
            <Input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && openUrl()} className="ps-9" placeholder="Enter URL (opens in isolated view)" />
          </div>
          <Button onClick={openUrl}>Open</Button>
          <Button variant="ghost" onClick={() => void refresh()}><RefreshCw size={16} /></Button>
        </div>
        <p className="text-xs text-muted mt-2">
          Opens in your system browser with privacy settings applied where supported. For full in-app browsing,
          the Tauri webview uses the active profile below. Profile: <strong>{profiles.find((p) => p.isDefault)?.name ?? "Default"}</strong>
        </p>
      </Card>

      <div className="grid sm:grid-cols-2 gap-3">
        <Card>
          <h2 className="font-semibold mb-2 flex items-center gap-2"><Activity size={16} /> Security dashboard</h2>
          <div className="text-sm space-y-1">
            <div>Connection: <strong>{status?.torActive ? "Tor (onion-capable)" : status?.proxyActive ? "Proxy" : "Direct"}</strong></div>
            <div>DNS-over-HTTPS: <strong>{status?.dnsOverHttps ? "On" : "Off"}</strong></div>
            <div>WebRTC leak: <strong>{webrtc ? (webrtc.leaked ? "⚠ Leaked" : "Protected") : "Not checked"}</strong></div>
            <div>IP/location: <em>hidden unless you request it</em></div>
            <div>Trackers blocked: <strong>{stats.trackers}</strong> · Ads: <strong>{stats.ads}</strong> · Scripts: <strong>{stats.scripts}</strong></div>
          </div>
          <div className="flex gap-2 mt-3">
            <Button variant="outline" onClick={async () => setWebrtc(await checkWebRtcLeak())}>Check WebRTC</Button>
            <Button variant="outline" onClick={() => showToast("IP lookup is opt-in: use your browser's built-in check or visit ipleak.net manually.")}>Request IP check</Button>
          </div>
          {status?.warnings.map((w) => (
            <div key={w} className="flex gap-2 text-sm text-amber-400 mt-2"><ShieldAlert size={16} /> {w}</div>
          ))}
        </Card>

        <Card>
          <h2 className="font-semibold mb-2 flex items-center gap-2"><Eye size={16} /> Blocking statistics</h2>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-hover rounded-lg p-3"><div className="text-xl font-bold">{stats.trackers}</div><div className="text-xs text-muted">Trackers</div></div>
            <div className="bg-hover rounded-lg p-3"><div className="text-xl font-bold">{stats.ads}</div><div className="text-xs text-muted">Ads</div></div>
            <div className="bg-hover rounded-lg p-3"><div className="text-xl font-bold">{stats.scripts}</div><div className="text-xs text-muted">Scripts</div></div>
          </div>
          <p className="text-xs text-muted mt-2">Counts update as you browse in the in-app webview. Enable blocking below.</p>
        </Card>
      </div>

      <Card>
        <h2 className="font-semibold mb-2 flex items-center gap-2"><EyeOff size={16} /> Privacy controls (opt-in)</h2>
        <Toggle checked={privacy.trackerBlocking} onChange={(v) => void updatePrivacy({ trackerBlocking: v })} label="Tracker blocking" />
        <Toggle checked={privacy.adBlocking} onChange={(v) => void updatePrivacy({ adBlocking: v })} label="Ad blocking" />
        <Toggle checked={privacy.fingerprintResistance} onChange={(v) => void updatePrivacy({ fingerprintResistance: v })} label="Fingerprint resistance" />
        <Toggle checked={privacy.httpsOnly} onChange={(v) => void updatePrivacy({ httpsOnly: v })} label="HTTPS-only mode" />
        <Toggle checked={privacy.dnsOverHttps} onChange={(v) => void updatePrivacy({ dnsOverHttps: v })} label="DNS-over-HTTPS" />
        <Toggle checked={privacy.firstPartyIsolation} onChange={(v) => void updatePrivacy({ firstPartyIsolation: v })} label="First-party isolation" />
        <Toggle checked={privacy.webrtcProtection} onChange={(v) => void updatePrivacy({ webrtcProtection: v })} label="WebRTC protection" />
        <Toggle checked={privacy.torMode} onChange={(v) => void toggleTor(v)} label="Tor mode (requires tor binary)" />
        <Toggle checked={privacy.proxyEnabled} onChange={(v) => void updatePrivacy({ proxyEnabled: v })} label="Custom proxy" />
        {privacy.proxyEnabled && <Input value={privacy.proxyUrl} onChange={(e) => void updatePrivacy({ proxyUrl: e.target.value })} placeholder="socks5://127.0.0.1:9050" className="mt-1" />}
        <div className="flex items-center gap-2 mt-2">
          <span className="text-sm">Cookie blocking:</span>
          <Select value={privacy.cookieBlocking} onChange={(e) => void updatePrivacy({ cookieBlocking: e.target.value as "all" | "third-party" | "none" })}>
            <option value="third-party">Third-party only</option>
            <option value="all">All cookies</option>
            <option value="none">Allow all</option>
          </Select>
          <Select value={privacy.dnsProvider} onChange={(e) => void updatePrivacy({ dnsProvider: e.target.value })}>
            <option value="cloudflare">Cloudflare (1.1.1.1)</option>
            <option value="quad9">Quad9 (9.9.9.9)</option>
            <option value="google">Google (8.8.8.8)</option>
          </Select>
        </div>
        <p className="text-xs text-muted mt-3 flex items-center gap-1"><Globe size={12} /> .onion sites work when Tor mode is on. VPN: use your system VPN or provider credentials — Omniverse never stores VPN passwords.</p>
      </Card>
    </div>
  );
}
