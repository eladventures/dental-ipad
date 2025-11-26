use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, Runtime,
};
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};

use crate::service_mode::ServiceMode;
use crate::service_installer::{
    setup_daemon_service_internal, cleanup_daemon_service,
    start_daemon_service, stop_daemon_service
};

/// Set up the system tray icon and menu
pub fn setup_system_tray<R: Runtime>(app: &AppHandle<R>) -> tauri::Result<()> {
    // Get current service mode
    let mode = app.state::<crate::CurrentServiceMode>();
    let mode_value = *mode.blocking_lock();
    let mode_str = mode_value.as_str();

    // Build tray menu
    let menu = build_tray_menu(app, mode_value)?;

    // Create tray icon
    let _tray = TrayIconBuilder::new()
        .menu(&menu)
        .icon(app.default_window_icon().unwrap().clone())
        .tooltip(format!("DentaLemon - {} mode", mode_str))
        .on_menu_event(move |app, event| {
            handle_tray_menu_event(app, event);
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                let app = tray.app_handle();
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }
        })
        .build(app)?;

    Ok(())
}

/// Build the tray menu based on current service mode
fn build_tray_menu<R: Runtime>(app: &AppHandle<R>, mode: ServiceMode) -> tauri::Result<Menu<R>> {
    let menu = Menu::new(app)?;

    // Mode indicator (non-clickable)
    let mode_label = match mode {
        ServiceMode::Embedded => "Mode: Embedded ⚡",
        ServiceMode::External => "Mode: External 🔗",
    };
    let _mode_item = MenuItem::with_id(app, "mode_indicator", mode_label, false, None::<&str>)?;
    menu.append(&_mode_item)?;

    // Separator
    let _separator1 = tauri::menu::PredefinedMenuItem::separator(app)?;
    menu.append(&_separator1)?;

    // Service management options (only show when in embedded mode)
    if mode == ServiceMode::Embedded {
        let _install_item =
            MenuItem::with_id(app, "install_service", "Install as Service", true, None::<&str>)?;
        menu.append(&_install_item)?;
    } else {
        // External mode - show service control options
        let _start_item = MenuItem::with_id(app, "start_service", "Start Service", true, None::<&str>)?;
        menu.append(&_start_item)?;

        let _stop_item = MenuItem::with_id(app, "stop_service", "Stop Service", true, None::<&str>)?;
        menu.append(&_stop_item)?;

        let _uninstall_item =
            MenuItem::with_id(app, "uninstall_service", "Uninstall Service", true, None::<&str>)?;
        menu.append(&_uninstall_item)?;
    }

    // Separator
    let _separator2 = tauri::menu::PredefinedMenuItem::separator(app)?;
    menu.append(&_separator2)?;

    // Show/Hide window
    let _show_item = MenuItem::with_id(app, "show_window", "Show Window", true, None::<&str>)?;
    menu.append(&_show_item)?;

    // Check for Updates
    let _check_updates_item = MenuItem::with_id(app, "check_updates", "Check for Updates", true, None::<&str>)?;
    menu.append(&_check_updates_item)?;

    // Separator
    let _separator3 = tauri::menu::PredefinedMenuItem::separator(app)?;
    menu.append(&_separator3)?;

    // Quit
    let _quit_item = tauri::menu::PredefinedMenuItem::quit(app, Some("Quit"))?;
    menu.append(&_quit_item)?;

    Ok(menu)
}

/// Handle tray menu events
fn handle_tray_menu_event<R: Runtime>(app: &AppHandle<R>, event: tauri::menu::MenuEvent) {
    match event.id().as_ref() {
        "show_window" => {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.set_focus();
            }
        }
        "check_updates" => {
            let app_clone = app.clone();
            tauri::async_runtime::spawn(async move {
                crate::check_for_updates(app_clone, true).await;
            });
        }
        "install_service" => {
            let app_clone = app.clone();
            tauri::async_runtime::spawn(async move {
                // Show confirmation dialog
                let confirm = app_clone
                    .dialog()
                    .message("Install Maestro as a system service?\n\nThis will allow Maestro to run automatically at login and continue running even when this app is closed.")
                    .title("Install Service")
                    .kind(MessageDialogKind::Info)
                    .buttons(MessageDialogButtons::YesNo)
                    .blocking_show();

                if confirm {
                    match setup_daemon_service_internal(&app_clone).await {
                        Ok(_) => {
                            app_clone
                                .dialog()
                                .message("Maestro service installed and started successfully!\n\nThe application will now restart to switch to external service mode.")
                                .title("Installation Complete")
                                .kind(MessageDialogKind::Info)
                                .blocking_show();

                            // Restart the app to switch to external service mode
                            app_clone.restart();
                        }
                        Err(e) => {
                            app_clone
                                .dialog()
                                .message(format!("Failed to install service: {}\n\nPlease check the logs for more details.", e))
                                .title("Installation Failed")
                                .kind(MessageDialogKind::Error)
                                .blocking_show();
                        }
                    }
                }
            });
        }
        "start_service" => {
            let app_clone = app.clone();
            tauri::async_runtime::spawn(async move {
                match start_daemon_service(None) {
                    Ok(_) => {
                        app_clone
                            .dialog()
                            .message("Maestro service started successfully!")
                            .title("Success")
                            .kind(MessageDialogKind::Info)
                            .blocking_show();
                    }
                    Err(e) => {
                        app_clone
                            .dialog()
                            .message(format!("Failed to start service: {}", e))
                            .title("Start Failed")
                            .kind(MessageDialogKind::Error)
                            .blocking_show();
                    }
                }
            });
        }
        "stop_service" => {
            let app_clone = app.clone();
            tauri::async_runtime::spawn(async move {
                // Show confirmation dialog
                let confirm = app_clone
                    .dialog()
                    .message("Stop Maestro service?\n\nAll managed services will be stopped.")
                    .title("Stop Service")
                    .kind(MessageDialogKind::Warning)
                    .buttons(MessageDialogButtons::YesNo)
                    .blocking_show();

                if confirm {
                    match stop_daemon_service() {
                        Ok(_) => {
                            app_clone
                                .dialog()
                                .message("Maestro service stopped successfully!")
                                .title("Success")
                                .kind(MessageDialogKind::Info)
                                .blocking_show();
                        }
                        Err(e) => {
                            app_clone
                                .dialog()
                                .message(format!("Failed to stop service: {}", e))
                                .title("Stop Failed")
                                .kind(MessageDialogKind::Error)
                                .blocking_show();
                        }
                    }
                }
            });
        }
        "uninstall_service" => {
            let app_clone = app.clone();
            tauri::async_runtime::spawn(async move {
                // Show confirmation dialog
                let confirm = app_clone
                    .dialog()
                    .message("Uninstall Maestro service?\n\nThis will stop and remove the service from your system.")
                    .title("Uninstall Service")
                    .kind(MessageDialogKind::Warning)
                    .buttons(MessageDialogButtons::YesNo)
                    .blocking_show();

                if confirm {
                    match cleanup_daemon_service().await {
                        Ok(_) => {
                            app_clone
                                .dialog()
                                .message("Maestro service uninstalled successfully!")
                                .title("Success")
                                .kind(MessageDialogKind::Info)
                                .blocking_show();
                        }
                        Err(e) => {
                            app_clone
                                .dialog()
                                .message(format!("Failed to uninstall service: {}", e))
                                .title("Uninstall Failed")
                                .kind(MessageDialogKind::Error)
                                .blocking_show();
                        }
                    }
                }
            });
        }
        _ => {}
    }
}
