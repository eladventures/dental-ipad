use anyhow::Result;

#[derive(Debug, Clone, Copy, PartialEq, serde::Serialize)]
pub enum ServiceMode {
    Embedded,
    External,
}

pub async fn detect_service_mode() -> Result<ServiceMode> {
    println!("🔍 Detecting service mode...");

    // First check if service is installed
    match crate::service_installer::is_service_installed().await {
        Ok(true) => {
            println!("✅ External service found in system service manager");

            // Verify it's actually healthy/running
            let health_check = crate::service_installer::is_daemon_healthy().await;
            println!("🏥 External service health check: {}", if health_check { "healthy" } else { "not healthy" });

            if health_check {
                println!("📡 Using external Maestro service");
                return Ok(ServiceMode::External);
            } else {
                println!("⚠️  External service installed but not healthy, will use embedded mode");
            }
        }
        Ok(false) => {
            println!("❌ No external service installation found");
        }
        Err(e) => {
            println!("⚠️  Error checking service installation: {}", e);
        }
    }

    println!("💻 Using embedded Maestro mode");
    Ok(ServiceMode::Embedded)
}

impl ServiceMode {
    pub fn as_str(&self) -> &'static str {
        match self {
            ServiceMode::Embedded => "embedded",
            ServiceMode::External => "external",
        }
    }
}
