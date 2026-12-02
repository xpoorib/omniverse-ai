# Plugins

## Manifest

A plugin is a folder (or `.omniverse-plugin` zip) containing `manifest.json`:

```json
{
  "id": "com.example.mytool",
  "name": "My Tool",
  "version": "1.0.0",
  "description": "Does X",
  "permissions": ["local-files"],
  "entry": "index.js"
}
```

## Permissions (least privilege)

| Permission | Meaning |
|---|---|
| `local-files` | Read/write app data dir |
| `network` | HTTP(S) to declared hosts only |
| `clipboard` | Read clipboard (prompted) |
| `notifications` | Show notifications |

Plugins run **sandboxed** (no `eval`, no core modification, no keychain access). Install prompts list every permission and what data it touches. Unknown permissions are rejected.

## Developer guide

1. Scaffold from `examples/hello-plugin/` (add before release).
2. Implement `activate(api)` — register tools, commands, and views.
3. Test with `npm run tauri:dev` → Tools → Install plugin.
4. Publish with a signed manifest + source link.

## Security warnings

- Only install plugins from sources you trust.
- Review the manifest before installing.
- Omniverse never auto-installs plugins.
