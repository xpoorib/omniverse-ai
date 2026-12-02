/**
 * Privacy engine — honest, opt-in controls. No "100% anonymity" claims.
 * Tor integration: shells out to system `tor` if installed (Tauri) or shows
 * setup instructions. All network changes require explicit user action.
 */
import type { PrivacySettings } from "../types";
import { isTauri } from "../lib/utils";

export const DEFAULT_PRIVACY: PrivacySettings = {
  trackerBlocking: true,
  adBlocking: true,
  fingerprintResistance: false,
  httpsOnly: true,
  dnsOverHttps: false,
  dnsProvider: "cloudflare",
  firstPartyIsolation: true,
  torMode: false,
  torEnabled: false,
  proxyEnabled: false,
  proxyUrl: "",
  webrtcProtection: true,
  cookieBlocking: "third-party",
  privateWindow: false,
};

export interface PrivacyStatus {
  torActive: boolean;
  proxyActive: boolean;
  dnsOverHttps: boolean;
  warnings: string[];
}

export async function getPrivacyStatus(p: PrivacySettings): Promise<PrivacyStatus> {
  const warnings: string[] = [];
  if (!p.trackerBlocking) warnings.push("Tracker blocking is OFF — sites can track you.");
  if (!p.httpsOnly) warnings.push("HTTPS-only mode is OFF — insecure sites allowed.");
  if (!p.torMode && !p.proxyEnabled) warnings.push("Tor/proxy not active — your IP is visible to sites you visit.");
  if (!p.webrtcProtection) warnings.push("WebRTC protection OFF — your IP may leak via WebRTC.");
  let torActive = false;
  if (isTauri() && p.torMode) {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      torActive = await invoke<boolean>("tor_status");
    } catch {
      torActive = false;
    }
  }
  return { torActive, proxyActive: p.proxyEnabled, dnsOverHttps: p.dnsOverHttps, warnings };
}

export async function setTorMode(enabled: boolean): Promise<void> {
  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    await invoke("tor_set_enabled", { enabled });
  }
}

export async function checkWebRtcLeak(): Promise<{ leaked: boolean; ip?: string }> {
  // Best-effort local check: enumerate ICE candidates.
  try {
    const pc = new RTCPeerConnection({ iceServers: [] });
    const candidates: string[] = [];
    pc.onicecandidate = (e) => {
      if (e.candidate?.candidate) candidates.push(e.candidate.candidate);
    };
    pc.createDataChannel("x");
    await pc.createOffer();
    await new Promise((r) => setTimeout(r, 800));
    pc.close();
    const leaked = candidates.some((c) => /udp|host/.test(c) && !/127\.0\.0\.1|::1/.test(c));
    return { leaked };
  } catch {
    return { leaked: false };
  }
}

export const PRIVACY_DISCLAIMER =
  "Privacy features reduce tracking but cannot guarantee anonymity. No browser or VPN can make you 100% anonymous. Tor, proxy, and VPN use is your responsibility — check local laws and site terms.";
