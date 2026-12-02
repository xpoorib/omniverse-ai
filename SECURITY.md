# Security

## Principles

- **Zero telemetry by default.** No analytics, crash reporting, or tracking. Telemetry requires explicit opt-in in Settings.
- **Least privilege.** Tauri capabilities grant only needed IPC. Microphone/camera never requested.
- **Secrets never in plaintext.** API keys live in the OS keychain (macOS Keychain / Windows Credential Manager / Linux Secret Service) via the Rust `keyring` crate. Browser fallback uses AES-GCM encrypted storage.
- **TLS enforced.** Certificate verification is never disabled.
- **Sanitized rendering.** All markdown/HTML passes through DOMPurify. CSP blocks inline scripts and `object-src`.
- **No logging of secrets.** API keys, prompts, and browsing history are never logged.

## Threat model

| Threat | Mitigation |
|---|---|
| Key exfiltration via config files | OS keychain; exports exclude keys |
| XSS via markdown | DOMPurify + CSP |
| Malicious plugins | Sandboxed, permission prompts, no core modification |
| Network interception | TLS-only, HTTPS-only mode, DoH option |
| Profile cross-contamination | Isolated storage per profile |

## What Omniverse does NOT do

- Does not claim 100% anonymity or unbreakable privacy.
- Does not facilitate illegal activity. Tor/proxy/VPN use is your responsibility.
- Does not modify Chrome/Edge profile files on import (read-only reference).

## Vulnerability reporting

Email: **security@omniverse-ai.example** (replace before release) or open a private GitHub Security Advisory.
Include: version, steps to reproduce, impact. We acknowledge within 72 hours.

## Incident response

1. Triage & severity assignment (24h)
2. Fix + regression test
3. Coordinated disclosure (90 days max)
4. Release notes + advisory
