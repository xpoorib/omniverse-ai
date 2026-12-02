//! Tor integration — shells out to system `tor` binary only when the user
//! explicitly enables Tor mode. No silent network changes.

use std::sync::atomic::{AtomicBool, Ordering};
use std::process::Command;

static TOR_ENABLED: AtomicBool = AtomicBool::new(false);

pub fn status() -> bool {
    TOR_ENABLED.load(Ordering::Relaxed) && tor_binary_available()
}

pub fn set_enabled(enabled: bool) -> Result<(), String> {
    if enabled && !tor_binary_available() {
        return Err("Tor binary not found. Install Tor (https://www.torproject.org) and restart Omniverse AI.".into());
    }
    TOR_ENABLED.store(enabled, Ordering::Relaxed);
    Ok(())
}

fn tor_binary_available() -> bool {
    Command::new("tor")
        .arg("--version")
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false)
}
