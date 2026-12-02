/**
 * Secure secret storage.
 * - In Tauri: delegates to Rust keychain commands (OS keychain, never plaintext on disk).
 * - In browser preview: AES-GCM encrypted localStorage with a user passphrase.
 * Secrets are never logged. See SECURITY.md.
 */
import { isTauri } from "./utils";

const ENC_PREFIX = "omni_enc_v1:";
const VAULT_KEY = "omni_vault_key";

async function getOrCreateKey(passphrase?: string): Promise<CryptoKey> {
  const stored = localStorage.getItem(VAULT_KEY);
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase ?? stored ?? "omniverse-local-vault"),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: new TextEncoder().encode("omniverse-salt"), iterations: 100_000, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encrypt(plaintext: string, passphrase?: string): Promise<string> {
  const key = await getOrCreateKey(passphrase);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext));
  const buf = new Uint8Array(iv.length + ct.byteLength);
  buf.set(iv);
  buf.set(new Uint8Array(ct), iv.length);
  return ENC_PREFIX + btoa(String.fromCharCode(...buf));
}

async function decrypt(cipher: string, passphrase?: string): Promise<string> {
  const raw = cipher.slice(ENC_PREFIX.length);
  const buf = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
  const key = await getOrCreateKey(passphrase);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12) }, key, buf.slice(12));
  return new TextDecoder().decode(pt);
}

export async function storeSecret(ref: string, value: string, passphrase?: string): Promise<void> {
  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    await invoke("keychain_set", { key: ref, value });
    return;
  }
  localStorage.setItem(`secret:${ref}`, await encrypt(value, passphrase));
}

export async function readSecret(ref: string, passphrase?: string): Promise<string | null> {
  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    try {
      return (await invoke<string | null>("keychain_get", { key: ref })) ?? null;
    } catch {
      return null;
    }
  }
  const v = localStorage.getItem(`secret:${ref}`);
  if (!v) return null;
  try {
    return await decrypt(v, passphrase);
  } catch {
    return null;
  }
}

export async function deleteSecret(ref: string): Promise<void> {
  if (isTauri()) {
    const { invoke } = await import("@tauri-apps/api/core");
    await invoke("keychain_delete", { key: ref }).catch(() => {});
    return;
  }
  localStorage.removeItem(`secret:${ref}`);
}

export async function hasSecret(ref: string): Promise<boolean> {
  return (await readSecret(ref)) !== null;
}
