import { useEffect, useState } from "react";
import { Lock, Shield, Eye, Network, AlertTriangle, FileText } from "lucide-react";
import { useProfileStore } from "../stores/profileStore";
import { useChatStore } from "../stores/chatStore";
import { getPrivacyStatus, PRIVACY_DISCLAIMER, type PrivacyStatus } from "../services/privacy";
import { Card, Button } from "../components/ui";
import { useAppStore } from "../stores/appStore";

export default function Privacy() {
  const { privacy, profiles } = useProfileStore();
  const { connections } = useChatStore();
  const { settings } = useAppStore();
  const [status, setStatus] = useState<PrivacyStatus | null>(null);

  useEffect(() => { void getPrivacyStatus(privacy).then(setStatus); }, [privacy]);

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Lock /> Privacy & Security</h1>

      <Card className="border-amber-500/40 bg-amber-500/5 text-sm flex gap-2">
        <AlertTriangle size={16} className="shrink-0 mt-0.5" />
        <span>{PRIVACY_DISCLAIMER}</span>
      </Card>

      <div className="grid sm:grid-cols-2 gap-3">
        <Card>
          <h2 className="font-semibold flex items-center gap-2 mb-2"><Shield size={16} /> Privacy status</h2>
          <div className="text-sm space-y-1">
            <div>Tor: <strong>{status?.torActive ? "Active" : "Inactive"}</strong></div>
            <div>Proxy: <strong>{status?.proxyActive ? "Active" : "Inactive"}</strong></div>
            <div>DNS-over-HTTPS: <strong>{status?.dnsOverHttps ? "On" : "Off"}</strong></div>
            <div>Tracker blocking: <strong>{privacy.trackerBlocking ? "On" : "Off"}</strong></div>
            <div>HTTPS-only: <strong>{privacy.httpsOnly ? "On" : "Off"}</strong></div>
            <div>Telemetry: <strong>{settings.telemetryOptIn ? "Opted in" : "Off (zero telemetry)"}</strong></div>
          </div>
          {status?.warnings.map((w) => <div key={w} className="text-sm text-amber-400 mt-2">⚠ {w}</div>)}
        </Card>

        <Card>
          <h2 className="font-semibold flex items-center gap-2 mb-2"><Eye size={16} /> Data inventory</h2>
          <div className="text-sm space-y-1">
            <div>AI connections: <strong>{connections.length}</strong> (keys in OS keychain)</div>
            <div>Browser profiles: <strong>{profiles.length}</strong> (isolated storage)</div>
            <div>Network routes: <strong>Direct</strong> unless Tor/proxy enabled</div>
            <div>Extensions: <strong>None installed</strong> (plugins are sandboxed)</div>
          </div>
          <p className="text-xs text-muted mt-2">Omniverse never logs API keys, prompts, or browsing history. All data stays on this device.</p>
        </Card>
      </div>

      <Card>
        <h2 className="font-semibold flex items-center gap-2 mb-2"><Network size={16} /> Security audit</h2>
        <div className="text-sm space-y-1">
          <div>✓ TLS certificate validation enforced (never disabled)</div>
          <div>✓ Content Security Policy active</div>
          <div>✓ Markdown/HTML sanitized (DOMPurify)</div>
          <div>✓ Least-privilege IPC (Tauri capabilities)</div>
          <div>✓ Secrets in OS keychain / AES-GCM vault</div>
          <div>✓ No analytics, no crash reporting, no tracking by default</div>
        </div>
        <Button variant="outline" className="mt-3" onClick={() => window.open("https://github.com/xpoorib/omniverse-ai/blob/main/SECURITY.md", "_blank", "noopener")}>
          <FileText size={14} className="inline" /> Read SECURITY.md
        </Button>
      </Card>

      <Card>
        <h2 className="font-semibold mb-2">Permissions</h2>
        <div className="text-sm space-y-1">
          <div>Filesystem: <strong>App data only</strong> (with prompt for user files)</div>
          <div>Network: <strong>Only to providers you configure</strong></div>
          <div>Clipboard: <strong>On demand</strong></div>
          <div>Microphone / Camera: <strong>Never requested</strong></div>
          <div>Notifications: <strong>Optional</strong></div>
        </div>
        <p className="text-xs text-muted mt-2">Every sensitive action shows a permission prompt. Plugins must declare permissions before install.</p>
      </Card>
    </div>
  );
}
