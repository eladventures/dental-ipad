use tauri::{Manager, Emitter, WindowEvent};
use tauri_plugin_updater::UpdaterExt;
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};
use serde_json::json;
use std::sync::Arc;
use tokio::sync::{Mutex, oneshot};
use maestro::{Orchestrator, api::{ApiServer, ApiServerConfig}};

pub mod service_installer;
pub mod service_mode;
pub mod tray;

use crate::service_installer::wait_for_daemon_healthy;
use crate::service_mode::{ServiceMode, detect_service_mode};

// Global state to hold orchestrator and API shutdown signal
type EmbeddedOrchestrator = Arc<Orchestrator>;
type ApiShutdownSignal = Arc<Mutex<Option<oneshot::Sender<()>>>>;
type CurrentServiceMode = Arc<Mutex<ServiceMode>>;

// ===== Graceful Shutdown Helper =====

async fn graceful_shutdown(
    reason: &str,
    orchestrator: Option<EmbeddedOrchestrator>,
    api_shutdown: Option<ApiShutdownSignal>
) {
    println!("Graceful shutdown initiated: {}", reason);

    // Stop embedded orchestrator if running
    if let Some(orch) = orchestrator {
        println!("Stopping embedded Maestro orchestrator...");
        if let Err(e) = orch.stop().await {
            eprintln!("Error stopping orchestrator: {}", e);
        }
    }

    // Signal API server to shut down
    if let Some(signal) = api_shutdown {
        if let Some(tx) = signal.lock().await.take() {
            let _ = tx.send(());
            println!("API server shutdown signal sent");
        }
    }

    // External service keeps running - it's a system service
    // Service manager handles persistence
    std::process::exit(0);
}

pub async fn check_for_updates<R: tauri::Runtime>(handle: tauri::AppHandle<R>, is_manual: bool) {
    if let Ok(updater) = handle.updater() {
        match updater.check().await {
            Ok(Some(update)) => {
                println!("Update available: {} -> {}", update.current_version, update.version);

                // Show confirmation dialog
                let message = format!(
                    "Update v{} is available. Would you like to install it now?",
                    update.version
                );

                let confirm = handle
                    .dialog()
                    .message(message)
                    .title("Update Available")
                    .kind(MessageDialogKind::Info)
                    .buttons(MessageDialogButtons::YesNo)
                    .blocking_show();

                if confirm {
                    println!("User confirmed update, downloading and installing...");

                    // Track download progress
                    use std::sync::{Arc, Mutex};
                    let downloaded = Arc::new(Mutex::new(0u64));
                    let last_percentage = Arc::new(Mutex::new(0u8));
                    let handle_for_progress = handle.clone();

                    if let Err(e) = update.download_and_install(
                        move |chunk_length, content_length| {
                            // Progress callback
                            let mut downloaded_bytes = downloaded.lock().unwrap();
                            *downloaded_bytes += chunk_length as u64;

                            if let Some(total) = content_length {
                                let percentage = ((*downloaded_bytes as f64 / total as f64) * 100.0) as u8;
                                let mut last_pct = last_percentage.lock().unwrap();

                                // Update every 5% or at 100%
                                if percentage >= *last_pct + 5 || percentage == 100 {
                                    *last_pct = percentage;
                                    println!("Download progress: {}% ({}/{})", percentage, *downloaded_bytes, total);

                                    // Emit event for potential frontend listeners
                                    let _ = handle_for_progress.emit("update-download-progress", json!({
                                        "percentage": percentage,
                                        "downloaded": *downloaded_bytes,
                                        "total": total
                                    }));
                                }
                            } else {
                                // No content length, just log bytes downloaded
                                println!("Downloaded: {} bytes", *downloaded_bytes);
                            }
                        },
                        || {
                            // Download finished callback
                            println!("Update download completed, installing...");
                        }
                    ).await {
                        eprintln!("Failed to download and install update: {}", e);
                        handle
                            .dialog()
                            .message(format!("Failed to install update: {}", e))
                            .title("Update Error")
                            .kind(MessageDialogKind::Error)
                            .blocking_show();
                    } else {
                        // Success - show completion message
                        println!("Update installed successfully, preparing to restart...");

                        handle
                            .dialog()
                            .message("Update downloaded and installed successfully. The application will restart to apply the update.")
                            .title("Update Complete")
                            .kind(MessageDialogKind::Info)
                            .buttons(MessageDialogButtons::Ok)
                            .blocking_show();

                        // Restart the application to apply the update
                        println!("Restarting application...");
                        handle.restart();
                    }
                } else {
                    println!("User declined update");
                }
            }
            Ok(None) => {
                println!("No updates available");
                if is_manual {
                    // Only show "no updates" dialog for manual checks
                    let current_version = handle.package_info().version.to_string();
                    handle
                        .dialog()
                        .message(format!("You're running the latest version (v{}).", current_version))
                        .title("No Updates Available")
                        .kind(MessageDialogKind::Info)
                        .buttons(MessageDialogButtons::Ok)
                        .blocking_show();
                }
            }
            Err(e) => {
                eprintln!("Failed to check for updates: {}", e);
                if is_manual {
                    handle
                        .dialog()
                        .message(format!("Failed to check for updates: {}", e))
                        .title("Update Check Error")
                        .kind(MessageDialogKind::Error)
                        .blocking_show();
                }
            }
        }
    }
}

// ===== Desktop Configuration Commands =====

#[tauri::command]
async fn get_runtime_config() -> Result<serde_json::Value, String> {
    let base_url = "http://localhost:7500";

    Ok(serde_json::json!({
        "api_url": base_url,
        "hapihub_url": base_url
    }))
}

#[tauri::command]
async fn is_desktop_configured() -> Result<bool, String> {
    // Get service overrides from maestro API
    let client = reqwest::Client::new();
    let response = client
        .get("http://localhost:7333/api/services/overrides")
        .send()
        .await
        .map_err(|e| format!("Failed to fetch service overrides: {}", e))?;

    let overrides: serde_json::Value = response
        .json()
        .await
        .map_err(|e| format!("Failed to parse service overrides: {}", e))?;

    // Check if syncd has SYNC_KEY in env
    Ok(overrides
        .get("syncd")
        .and_then(|syncd| syncd.get("env"))
        .and_then(|env| env.get("SYNC_KEY"))
        .is_some())
}

#[tauri::command]
async fn configure_desktop(
    organization_id: String,
    api_server: String,
) -> Result<(), String> {
    use nanoid::nanoid;

    // 1. Derive sync server from API server
    let sync_server = derive_sync_server(&api_server);

    // 2. Create syncbase client via API
    let client = reqwest::Client::new();
    let create_response = client
        .post(format!("{}/system-syncbases", api_server))
        .json(&serde_json::json!({
            "organization": organization_id
        }))
        .send()
        .await
        .map_err(|e| format!("Failed to create syncbase client: {}", e))?;

    let syncbase_client: serde_json::Value = create_response
        .json()
        .await
        .map_err(|e| format!("Failed to parse syncbase client response: {}", e))?;

    let sync_key = syncbase_client
        .get("id")
        .and_then(|id| id.as_str())
        .ok_or("Missing id in syncbase client response")?;

    // 3. Build service overrides with encryption keys (from syncbaseapp)
    let service_overrides = serde_json::json!({
        "syncd": {
            "env": {
                "SYNC_KEY": sync_key,
                "SYNC_ORGANIZATION": organization_id,
                "SYNC_REMOTE_URI": sync_server,
                "SYNC_INSTANCE_ID": nanoid!(),
                "ENC_BILLING_INVOICES": "1::1::U2FsdGVkX18pMVJZY+K+A0yK1X96RX2fU5uxrWR/kCJ6Y/VQ5F8rVN+F0e5r9RVk:UuNrD9DyC9Wz9VnwkG0+fXr/PfcKKXy3UbRsZg/q9Nc=",
                "ENC_BILLING_ITEMS": "1::1::U2FsdGVkX18SvOe/cXr/KxRp6dZ8qFr9KqUr2RFJiJX7w/8F1+h6vN8D0c7t9QZp:ZwVuQ8RwN0Wz6FxzkY3+fXz/BfcKNXx3ZbNsYg/u8Oc=",
                "ENC_BILLING_PAYMENTS": "1::1::U2FsdGVkX19McJZYb+D+E0sG0Y95OZ2fZ5rxsXO/nDK7x/YR6G9sXO+G1f6s0SWl:XwOsR9SxP9Xz9XyznZ4+gYz/QgdLOYy4acOtZh/v9Pd=",
                "ENC_MEDICAL_RECORDS": "1::1::U2FsdGVkX1+ObKaZc+E+F1tH1Z86Pa3ga6syuYP/oEL8y/ZS7H0tYP+H2g7t1TXm:YxPtS0TyQ0Yz0YzzoaB5+hZz/RheMP Zz5bdPuai/w0Pe=",
                "ENC_PERSONAL_DETAILS": "1::1::U2FsdGVkX1/PcLbad+F+G2uI2a97Qb4hb7tzvZQ/pFM9z/aT8I1uZQ+I3h8u2UYn:ZyQuT1UzR1a A1a0pBhC6+iaA/SifNQa A6ceBvbj/x1Qf="
            },
            "env_merge_strategy": "merge",
            "args": [],
            "args_merge_strategy": "merge"
        }
    });

    // 4. Update maestro service overrides
    let update_response = client
        .post("http://localhost:7333/api/services/overrides")
        .json(&service_overrides)
        .send()
        .await
        .map_err(|e| format!("Failed to update service overrides: {}", e))?;

    if !update_response.status().is_success() {
        return Err(format!(
            "Failed to update service overrides: {}",
            update_response.status()
        ));
    }

    // 5. Restart syncd service
    let restart_response = client
        .post("http://localhost:7333/api/services/syncd/restart")
        .send()
        .await
        .map_err(|e| format!("Failed to restart syncd service: {}", e))?;

    if !restart_response.status().is_success() {
        return Err(format!(
            "Failed to restart syncd service: {}",
            restart_response.status()
        ));
    }

    Ok(())
}

#[tauri::command]
async fn get_desktop_status() -> Result<serde_json::Value, String> {
    // Get syncd service info from maestro
    let client = reqwest::Client::new();
    let services_response = client
        .get("http://localhost:7333/api/services")
        .send()
        .await
        .map_err(|e| format!("Failed to fetch services: {}", e))?;

    let services: serde_json::Value = services_response
        .json()
        .await
        .map_err(|e| format!("Failed to parse services: {}", e))?;

    // Find syncd service and get its port
    let syncd_port = services
        .as_array()
        .and_then(|arr| {
            arr.iter().find(|s| {
                s.get("name")
                    .and_then(|n| n.as_str())
                    .map(|n| n == "syncd")
                    .unwrap_or(false)
            })
        })
        .and_then(|syncd| syncd.get("port"))
        .and_then(|p| p.as_u64())
        .ok_or("Syncd service not found or no port assigned")?;

    // Fetch status from syncd directly
    let status_response = client
        .get(format!("http://localhost:{}/status", syncd_port))
        .send()
        .await
        .map_err(|e| format!("Failed to fetch syncd status: {}", e))?;

    let status: serde_json::Value = status_response
        .json()
        .await
        .map_err(|e| format!("Failed to parse syncd status: {}", e))?;

    Ok(status)
}

// Helper function to derive sync server from API server
fn derive_sync_server(api_server: &str) -> String {
    let url = url::Url::parse(api_server).unwrap_or_else(|_| {
        url::Url::parse(&format!("https://{}", api_server)).unwrap()
    });

    let hostname = url.host_str().unwrap_or(api_server);
    let parts: Vec<&str> = hostname.split('.').collect();

    let sync_hostname = if parts.len() == 2 {
        // api.dentalemon.com → sync.dentalemon.com
        format!("sync.{}", hostname)
    } else if parts.len() >= 3 {
        // api.staging.dentalemon.com → sync.staging.dentalemon.com
        let rest = parts[1..].join(".");
        format!("sync.{}", rest)
    } else {
        // Fallback: just use the original
        hostname.to_string()
    };

    format!("{}://{}", url.scheme(), sync_hostname)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .on_window_event(|window, event| match event {
        WindowEvent::CloseRequested { api, .. } => {
            // Prevent default close behavior
            api.prevent_close();

            // Clone window handle for use in async block
            let window_clone = window.clone();

            // Show confirmation dialog
            tauri::async_runtime::spawn(async move {
                let confirm = window_clone
                    .dialog()
                    .message("Are you sure you want to close DentaLemon? This will stop all running services.")
                    .title("Confirm Exit")
                    .kind(MessageDialogKind::Warning)
                    .buttons(MessageDialogButtons::YesNo)
                    .blocking_show();

                if confirm {
                    // Extract orchestrator and API shutdown from app state
                    let orchestrator = window_clone.state::<Arc<Mutex<Option<Arc<Orchestrator>>>>>();
                    let orch_opt = orchestrator.lock().await.clone();
                    
                    let api_shutdown = window_clone.state::<ApiShutdownSignal>();
                    
                    // Gracefully shut down orchestrator and API server
                    graceful_shutdown("user confirmation", orch_opt, Some(api_shutdown.inner().clone())).await;
                }
                // If not confirmed, window stays open (already prevented)
            });
        }
        _ => {}  // Ignore other window events
    })
    .plugin(tauri_plugin_single_instance::init(|app, _argv, _cwd| {
        // Bring existing window to front
        if let Some(window) = app.get_webview_window("main") {
            let _ = window.show();
            let _ = window.set_focus();
            let _ = window.unminimize();
        }
    }))
    .plugin(tauri_plugin_fs::init())
    .plugin(tauri_plugin_shell::init())
    .plugin(tauri_plugin_dialog::init())
    .plugin(tauri_plugin_http::init())
    .plugin(tauri_plugin_devtools::init())
    .plugin(tauri_plugin_updater::Builder::new().build())
    .plugin(tauri_plugin_process::init())
    .plugin(tauri_plugin_opener::init())
    .plugin(tauri_plugin_clipboard_manager::init())
    .setup(|app| {
      // Initialize state - orchestrator will be created in async block
      let orchestrator: Arc<Mutex<Option<Arc<Orchestrator>>>> = Arc::new(Mutex::new(None));
      let api_shutdown: ApiShutdownSignal = Arc::new(Mutex::new(None));
      let service_mode: CurrentServiceMode = Arc::new(Mutex::new(ServiceMode::Embedded));
      
      // Manage all state for access from handlers
      app.manage(orchestrator.clone());
      app.manage(api_shutdown.clone());
      app.manage(service_mode.clone());
      
      let app_handle = app.handle().clone();
      let orch_clone = orchestrator.clone();
      let api_clone = api_shutdown.clone();
      let mode_clone = service_mode.clone();
      
      // Detect service mode and start appropriate service
      tauri::async_runtime::spawn(async move {
          // Give frontend time to set up event listeners
          tokio::time::sleep(tokio::time::Duration::from_millis(200)).await;

          println!("🚀 Detecting Maestro service mode...");

          // Detect whether to use embedded or external service
          let mode = match detect_service_mode().await {
              Ok(m) => m,
              Err(e) => {
                  eprintln!("Failed to detect service mode: {}, defaulting to embedded", e);
                  ServiceMode::Embedded
              }
          };

          // Update mode state
          *mode_clone.lock().await = mode;
          
          println!("📍 Service mode: {}", mode.as_str());
          let _ = app_handle.emit("service:mode", mode.as_str());

          match mode {
              ServiceMode::Embedded => {
                  println!("Starting embedded Maestro orchestrator...");
                  let _ = app_handle.emit("service:starting", "Starting embedded Maestro...");

                  // Create and start orchestrator
                  match Orchestrator::new().await {
                      Ok(new_orch) => {
                          let real_orch = Arc::new(new_orch);
                          
                          // Store orchestrator in state
                          *orch_clone.lock().await = Some(real_orch.clone());
                          
                          // Start orchestrator
                          match real_orch.start().await {
                              Ok(_) => {
                                  println!("✅ Embedded Maestro orchestrator started successfully");

                                  // Check if manifest already exists (from history or previous configuration)
                                  match real_orch.get_manifest().await {
                                      Ok(Some(manifest)) => {
                                          println!("📦 Existing manifest found: {} (source: {:?})",
                                              manifest.version,
                                              manifest.source.as_deref().unwrap_or("unknown")
                                          );
                                          let _ = app_handle.emit("manifest:restored", json!({
                                              "version": manifest.version,
                                              "source": manifest.source
                                          }));
                                      }
                                      Ok(None) => {
                                          // No manifest exists - load default DentaLemon manifest
                                          let manifest_url = "https://downloads.dentalemon.com/maestro/manifests/dentalemonx.json";
                                          println!("📦 No manifest found, loading default DentaLemon manifest from: {}", manifest_url);

                                          match real_orch.set_manifest_from_url(manifest_url).await {
                                              Ok(_) => {
                                                  println!("✅ DentaLemon manifest loaded successfully");
                                                  let _ = app_handle.emit("manifest:loaded", manifest_url);
                                              }
                                              Err(e) => {
                                                  eprintln!("⚠️  Failed to load DentaLemon manifest: {}", e);
                                                  eprintln!("    The application will continue but services may not be available.");
                                                  let _ = app_handle.emit("manifest:load-failed", format!("{}", e));
                                              }
                                          }
                                      }
                                      Err(e) => {
                                          eprintln!("⚠️  Failed to check for existing manifest: {}", e);
                                      }
                                  }

                                  // Start API server
                                  let config = ApiServerConfig {
                                      bind_addr: ([127, 0, 0, 1], 7333).into(),
                                      ..Default::default()
                                  };
                                  
                                  let (shutdown_tx, shutdown_rx) = oneshot::channel();
                                  *api_clone.lock().await = Some(shutdown_tx);
                                  
                                  let api_server = ApiServer::with_config(real_orch.clone(), config);
                                  
                                  tauri::async_runtime::spawn(async move {
                                      if let Err(e) = api_server.serve_with_shutdown(async move {
                                          shutdown_rx.await.ok();
                                      }).await {
                                          eprintln!("API server error: {}", e);
                                      }
                                  });
                                  
                                  println!("✅ API server started on port 7333");
                                  let _ = app_handle.emit("service:ready", "Embedded Maestro is ready!");
                              }
                              Err(e) => {
                                  eprintln!("❌ Failed to start embedded Maestro: {}", e);
                                  let error_msg = format!("Failed to start embedded Maestro: {}", e);
                                  let _ = app_handle.emit("service:error", &error_msg);

                                  // Give frontend time to display error
                                  tokio::time::sleep(tokio::time::Duration::from_secs(3)).await;

                                  // Show error dialog and exit
                                  app_handle
                                      .dialog()
                                      .message(format!("Failed to start DentaLemon orchestrator.\n\nError: {}\n\nThe application will now exit. Please restart to try again.", e))
                                      .title("Orchestrator Startup Failed")
                                      .kind(MessageDialogKind::Error)
                                      .blocking_show();

                                  graceful_shutdown("orchestrator startup failed", None, None).await;
                              }
                          }
                      }
                      Err(e) => {
                          eprintln!("❌ Failed to create embedded Maestro: {}", e);
                          let error_msg = format!("Failed to create embedded Maestro: {}", e);
                          let _ = app_handle.emit("service:error", &error_msg);

                          // Give frontend time to display error
                          tokio::time::sleep(tokio::time::Duration::from_secs(3)).await;

                          // Show error dialog and exit
                          app_handle
                              .dialog()
                              .message(format!("Failed to initialize DentaLemon orchestrator.\n\nError: {}\n\nThe application will now exit. Please restart to try again.", e))
                              .title("Orchestrator Initialization Failed")
                              .kind(MessageDialogKind::Error)
                              .blocking_show();

                          graceful_shutdown("orchestrator initialization failed", None, None).await;
                      }
                  }
              }
              ServiceMode::External => {
                  println!("Using external Maestro service");
                  let _ = app_handle.emit("service:starting", "Connecting to external Maestro...");

                  // Verify external service is healthy
                  if let Err(e) = wait_for_daemon_healthy(Some(&app_handle)).await {
                      eprintln!("External Maestro service not healthy: {}", e);
                      let _ = app_handle.emit("service:error", format!("External service not healthy: {}", e));
                  } else {
                      println!("✅ External Maestro is healthy");
                      let _ = app_handle.emit("service:ready", "External Maestro is ready!");
                  }
              }
          }
      });

      // Add signal handling for graceful shutdown
      let orch_for_signal = orchestrator.clone();
      let api_for_signal = api_shutdown.clone();
      tauri::async_runtime::spawn(async move {
          use tokio::signal;

          let shutdown_signal = async {
              let ctrl_c = async {
                  signal::ctrl_c().await
                      .expect("failed to install Ctrl+C handler");
              };

              #[cfg(unix)]
              let terminate = async {
                  signal::unix::signal(signal::unix::SignalKind::terminate())
                      .expect("failed to install signal handler")
                      .recv()
                      .await;
              };

              #[cfg(not(unix))]
              let terminate = std::future::pending::<()>();

              tokio::select! {
                  _ = ctrl_c => {
                      println!("Received Ctrl+C signal");
                  },
                  _ = terminate => {
                      println!("Received terminate signal");
                  },
              }
          };

          shutdown_signal.await;
          
          // Extract orchestrator from Option wrapper
          let orch_opt = orch_for_signal.lock().await.clone();
          graceful_shutdown("system signal", orch_opt, Some(api_for_signal)).await;
      });

      // Setup system tray
      tray::setup_system_tray(&app.handle())?;

      // Check for updates on startup (in background)
      let handle = app.handle().clone();
      tauri::async_runtime::spawn(async move {
        check_for_updates(handle, false).await;  // false = startup check
      });

      Ok(())
    })
    .invoke_handler(tauri::generate_handler![
        crate::service_installer::setup_daemon_service,
        crate::service_installer::cleanup_daemon_service,
        crate::service_installer::check_service_status,
        crate::service_installer::start_daemon_service_cmd,
        crate::service_installer::stop_daemon_service_cmd,
        get_runtime_config,
        is_desktop_configured,
        configure_desktop,
        get_desktop_status,
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
