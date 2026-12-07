// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    #[cfg(target_os = "linux")]
    {
        // Avoid WebKitGTK Wayland DMA-BUF compositing glitches on Linux.
        // Prefer XWayland (keeps GPU acceleration) when DISPLAY is present,
        // and fall back to disabling compositing mode on pure Wayland sessions.
        if std::env::var_os("WAYLAND_DISPLAY").is_some()
            && std::env::var_os("COUNTER_FRESH_NATIVE_WAYLAND").is_none()
        {
            if std::env::var_os("DISPLAY").is_some() {
                std::env::set_var("GDK_BACKEND", "x11");
            } else if std::env::var_os("WEBKIT_DISABLE_COMPOSITING_MODE").is_none() {
                std::env::set_var("WEBKIT_DISABLE_COMPOSITING_MODE", "1");
            }
        }
    }

    counter_fresh_lib::run()
}
