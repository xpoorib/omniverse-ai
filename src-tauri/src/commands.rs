//! Tauri IPC commands — strict validation, no logging of secrets.

use crate::{keychain, tor};

#[tauri::command]
pub fn keychain_set(key: String, value: String) -> Result<(), String> {
    if value.len() > 8192 {
        return Err("value too large".into());
    }
    keychain::set(&key, &value)
}

#[tauri::command]
pub fn keychain_get(key: String) -> Result<Option<String>, String> {
    keychain::get(&key)
}

#[tauri::command]
pub fn keychain_delete(key: String) -> Result<(), String> {
    keychain::delete(&key)
}

#[tauri::command]
pub fn tor_status() -> bool {
    tor::status()
}

#[tauri::command]
pub fn tor_set_enabled(enabled: bool) -> Result<(), String> {
    tor::set_enabled(enabled)
}

#[tauri::command]
pub fn app_version() -> &'static str {
    env!("CARGO_PKG_VERSION")
}
