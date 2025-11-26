use std::path::PathBuf;
#[cfg(not(target_os = "windows"))]
use service_manager::*;
#[cfg(not(target_os = "windows"))]
use std::ffi::OsString;
use tauri::{command, Manager, AppHandle, Emitter};

fn emit_service_event<R: tauri::Runtime>(app: &AppHandle<R>, event: &str, message: &str) {
    let _ = app.emit(event, message);
}

pub fn install_daemon_service(binary_path: PathBuf, app: Option<&AppHandle>) -> Result<(), String> {
    if let Some(app_handle) = app {
        emit_service_event(app_handle, "service:installing", "Installing daemon service");
    }

    // On Windows, run as a background process instead of a service
    // Windows services require SCM protocol implementation which maestro doesn't have
    #[cfg(target_os = "windows")]
    {
        use std::process::Command;
        use std::os::windows::process::CommandExt;

        if let Some(app_handle) = app {
            emit_service_event(app_handle, "service:starting", "Starting maestro as background process");
        }

        // Start maestro as a detached background process
        const CREATE_NO_WINDOW: u32 = 0x08000000;
        const DETACHED_PROCESS: u32 = 0x00000008;

        Command::new(binary_path)
            .args(["run", "--api-enabled", "--api-port", "7333"])
            .creation_flags(CREATE_NO_WINDOW | DETACHED_PROCESS)
            .spawn()
            .map_err(|e| format!("Failed to start maestro process: {}", e))?;

        if let Some(app_handle) = app {
            emit_service_event(app_handle, "service:started", "Maestro started as background process");
        }

        return Ok(());
    }

    // Non-Windows platforms
    #[cfg(not(target_os = "windows"))]
    {
        let mut manager = <dyn ServiceManager>::native()
            .map_err(|e| format!("Failed to detect service manager: {}", e))?;

        manager.set_level(ServiceLevel::User)
            .map_err(|e| format!("Failed to set service level: {}", e))?;

        let label = "com.lfh.maestro".parse()
            .map_err(|e| format!("Invalid service label: {}", e))?;

        // Create custom plist content with AssociatedBundleIdentifiers for icon support
        // This associates the service with the DentaLemon app bundle for icon display in Login Items
        let plist_content = r#"<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.lfh.maestro</string>
    <key>ProgramArguments</key>
    <array>
        <string>BINARY_PATH_PLACEHOLDER</string>
        <string>run</string>
        <string>--api-enabled</string>
        <string>--api-port</string>
        <string>7333</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>AssociatedBundleIdentifiers</key>
    <array>
        <string>com.dentalemon.desktop</string>
    </array>
</dict>
</plist>"#;

        let plist_with_path = plist_content.replace("BINARY_PATH_PLACEHOLDER", &binary_path.display().to_string());

        manager.install(ServiceInstallCtx {
            label,
            program: binary_path,
            args: vec![
            OsString::from("run"),
            OsString::from("--api-enabled"),
            OsString::from("--api-port"),
            OsString::from("7333"),
            ],
            contents: Some(plist_with_path),
            username: None,
            working_directory: None,
            environment: None,
            autostart: true,
            disable_restart_on_failure: false,
        }).map_err(|e| format!("Failed to install service: {}", e))?;

        Ok(())
    }
}

pub fn uninstall_daemon_service() -> Result<(), String> {
    // On Windows, just stop the process (no service to uninstall)
    #[cfg(target_os = "windows")]
    {
        return stop_daemon_service();
    }

    #[cfg(not(target_os = "windows"))]
    {
        let manager = <dyn ServiceManager>::native()
            .map_err(|e| format!("Failed to detect service manager: {}", e))?;

        manager.uninstall(ServiceUninstallCtx {
            label: "com.lfh.maestro".parse()
                .map_err(|e| format!("Invalid service label: {}", e))?,
        }).map_err(|e| format!("Failed to uninstall service: {}", e))?;

        Ok(())
    }
}

pub fn start_daemon_service(app: Option<&AppHandle>) -> Result<(), String> {
    if let Some(app_handle) = app {
        emit_service_event(app_handle, "service:starting", "Starting daemon service");
    }

    // On Windows, processes are started directly, not as services
    #[cfg(target_os = "windows")]
    {
        // Process is already started by install_daemon_service
        return Ok(());
    }

    #[cfg(not(target_os = "windows"))]
    {
        let manager = <dyn ServiceManager>::native()
            .map_err(|e| format!("Failed to detect service manager: {}", e))?;

        manager.start(ServiceStartCtx {
            label: "com.lfh.maestro".parse()
                .map_err(|e| format!("Invalid service label: {}", e))?,
        }).map_err(|e| format!("Failed to start service: {}", e))?;

        Ok(())
    }
}

pub fn stop_daemon_service() -> Result<(), String> {
    // On Windows, kill the maestro process
    #[cfg(target_os = "windows")]
    {
        use std::process::Command;

        // Try to stop maestro process using taskkill
        Command::new("taskkill")
            .args(["/IM", "maestro.exe", "/F"])
            .output()
            .map_err(|e| format!("Failed to stop maestro process: {}", e))?;

        return Ok(());
    }

    #[cfg(not(target_os = "windows"))]
    {
        let manager = <dyn ServiceManager>::native()
            .map_err(|e| format!("Failed to detect service manager: {}", e))?;

        manager.stop(ServiceStopCtx {
            label: "com.lfh.maestro".parse()
                .map_err(|e| format!("Invalid service label: {}", e))?,
        }).map_err(|e| format!("Failed to stop service: {}", e))?;

        Ok(())
    }
}

pub async fn is_service_installed() -> Result<bool, String> {
    // On Windows, check if maestro is running by checking the API endpoint
    #[cfg(target_os = "windows")]
    {
        // Check if maestro is running by trying to connect to its API
        use std::time::Duration;

        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(2))
            .build()
            .map_err(|e| format!("Failed to create HTTP client: {}", e))?;

        match client.get("http://localhost:7333/api/orchestrator/status").send().await {
            Ok(response) if response.status().is_success() => Ok(true),
            _ => Ok(false)
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        let manager = <dyn ServiceManager>::native()
            .map_err(|e| format!("Failed to detect service manager: {}", e))?;

        let label: ServiceLabel = "com.lfh.maestro".parse()
            .map_err(|e| format!("Invalid service label: {}", e))?;

        use service_manager::ServiceStatus as SvcStatus;

        match manager.status(ServiceStatusCtx { label }) {
            Ok(SvcStatus::NotInstalled) => Ok(false),
            Ok(SvcStatus::Running) | Ok(SvcStatus::Stopped(_)) => Ok(true),
            Err(e) => Err(format!("Failed to check service status: {}", e))
        }
    }
}

pub async fn is_daemon_healthy() -> bool {
    match reqwest::get("http://localhost:7333/api/orchestrator/status").await {
        Ok(response) => response.status().is_success(),
        Err(_) => false
    }
}

pub async fn wait_for_daemon_healthy(app: Option<&AppHandle>) -> Result<(), String> {
    if let Some(app_handle) = app {
        emit_service_event(app_handle, "service:health_check", "Waiting for service to become healthy");
    }

    for _ in 0..20 {
        tokio::time::sleep(tokio::time::Duration::from_millis(500)).await;
        if is_daemon_healthy().await {
            return Ok(());
        }
    }

    Err("Service failed to become healthy within 10 seconds".to_string())
}

/// Internal function that accepts generic Runtime type
pub async fn setup_daemon_service_internal<R: tauri::Runtime>(app: &tauri::AppHandle<R>) -> Result<(), String> {
    emit_service_event(app, "service:checking", "Checking service status");

    // Check if already installed and healthy
    if let Ok(true) = is_service_installed().await {
        if is_daemon_healthy().await {
            emit_service_event(app, "service:ready", "Service already running");
            return Ok(());
        }

        // Try to start existing service
        if start_daemon_service(None).is_ok()
            && wait_for_daemon_healthy(None).await.is_ok() {
            emit_service_event(app, "service:ready", "Service started");
            return Ok(());
        }

        emit_service_event(app, "service:installing", "Reinstalling service");
    }

    // Determine binary name
    #[cfg(all(target_arch = "aarch64", target_os = "macos"))]
    let binary_name = "maestro-aarch64-apple-darwin";
    #[cfg(all(target_arch = "x86_64", target_os = "macos"))]
    let binary_name = "maestro-x86_64-apple-darwin";
    #[cfg(all(target_arch = "x86_64", target_os = "linux"))]
    let binary_name = "maestro-x86_64-unknown-linux-gnu";
    #[cfg(all(target_arch = "aarch64", target_os = "linux"))]
    let binary_name = "maestro-aarch64-unknown-linux-gnu";
    #[cfg(all(target_arch = "x86_64", target_os = "windows"))]
    let binary_name = "maestro-x86_64-pc-windows-msvc.exe";

    emit_service_event(app, "service:installing", "Installing service");

    // Locate binary
    let resource_path = app.path().resource_dir()
        .map_err(|e| format!("Failed to get resource dir: {}", e))?;

    let dev_path = resource_path.join("..").join("..").join("binaries").join(binary_name);

    // Platform-specific production paths
    // In production, Tauri bundles the binary without the target triple suffix
    #[cfg(target_os = "windows")]
    let prod_path = resource_path.join("maestro.exe");

    #[cfg(target_os = "macos")]
    let prod_path = resource_path.join("..").join("MacOS").join("maestro");

    #[cfg(target_os = "linux")]
    let prod_path = resource_path.join("maestro");

    let binary_path = if dev_path.exists() {
        dev_path
    } else if prod_path.exists() {
        prod_path
    } else {
        return Err(format!("Binary not found at:\n  {}\n  {}", dev_path.display(), prod_path.display()));
    };

    // Install and start
    install_daemon_service(binary_path, None)?;
    start_daemon_service(None)?;
    wait_for_daemon_healthy(None).await?;

    emit_service_event(app, "service:ready", "Service ready");
    Ok(())
}

/// Tauri command wrapper
#[command]
pub async fn setup_daemon_service(app: tauri::AppHandle) -> Result<(), String> {
    setup_daemon_service_internal(&app).await
}

#[command]
pub async fn cleanup_daemon_service() -> Result<(), String> {
    let _ = stop_daemon_service();
    uninstall_daemon_service()
}

#[command]
pub async fn check_service_status() -> Result<ServiceStatus, String> {
    let installed = is_service_installed().await?;
    let running = if installed { is_daemon_healthy().await } else { false };

    Ok(ServiceStatus { installed, running })
}

#[derive(Debug, serde::Serialize)]
pub struct ServiceStatus {
    pub installed: bool,
    pub running: bool,
}

#[command]
pub async fn start_daemon_service_cmd() -> Result<(), String> {
    start_daemon_service(None)
}

#[command]
pub async fn stop_daemon_service_cmd() -> Result<(), String> {
    stop_daemon_service()
}
