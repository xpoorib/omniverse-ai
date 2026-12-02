//! Omniverse AI — Tauri backend
//! Security: least-privilege IPC, OS keychain for secrets, no telemetry,
//! strict input validation, TLS enforced (no custom cert handling).

mod commands;
mod keychain;
mod tor;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default().build())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .setup(|app| {
            // Ensure app data dir exists for SQLite.
            if let Some(dir) = app.path().app_data_dir().ok() {
                let _ = std::fs::create_dir_all(dir);
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::keychain_set,
            commands::keychain_get,
            commands::keychain_delete,
            commands::tor_status,
            commands::tor_set_enabled,
            commands::app_version,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Omniverse AI");
}
