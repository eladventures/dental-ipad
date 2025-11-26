# MYCURE Desktop App - Tauri Build Guide

## Overview

MYCURE Desktop is a cross-platform desktop application built with Tauri, combining a Vue.js frontend with a Rust backend. This provides native desktop performance while maintaining web technology familiarity.

**Key Features:**
- Native desktop performance
- Cross-platform compatibility (Linux, macOS, Windows)
- Custom MYCURE branding and icons
- DMG installer customization for macOS
- Multiple distribution formats per platform

## Quick Start

**Prerequisites:** Follow the official Tauri prerequisites guide for your platform:
👉 **[Tauri Prerequisites Guide](https://tauri.app/start/prerequisites/)**

**Important:** Frontend assets must be built before running Tauri build commands:
```bash
# Step 1: Build frontend assets
pnpm build-only

# Step 2: Build the desktop application
pnpm tauri:build
```

## Prerequisites Summary

### All Platforms
- **Node.js** 18+ with **pnpm** 9+
- **Rust** (latest stable)
- **Tauri CLI** (installed via npm)

### Per Platform Overview
- **Linux:** WebKit2GTK, GTK development libraries
- **macOS:** Xcode Command Line Tools
- **Windows:** Microsoft Visual Studio C++ Build Tools, WebView2

*Detailed setup instructions available in the official Tauri documentation.*

## Project Structure

```
apps/mycure/
├── src-tauri/
│   ├── Cargo.toml              # Rust dependencies
│   ├── tauri.conf.json         # Tauri configuration
│   ├── src/                    # Rust source code
│   ├── icons/                  # App icons (auto-generated)
│   ├── resources/              # Additional assets
│   │   └── dmg-background.png  # macOS DMG background
│   └── target/                 # Build outputs
├── src/                        # Vue.js frontend source
├── dist/                       # Built frontend assets
├── package.json               # Node.js dependencies & scripts
└── TAURI.md                   # This file
```

## Build Commands

### Development
```bash
# Start development server
pnpm tauri:dev

# Start frontend only
pnpm dev

# Build frontend assets only
pnpm build-only
```

### Production Builds

#### Cross-Platform
```bash
# Build frontend assets first (required)
pnpm build-only

# Build for current platform
pnpm tauri:build
```

#### Platform-Specific Builds
```bash
# macOS
pnpm build:mac-intel        # Intel Macs only
pnpm build:mac-arm          # Apple Silicon only

# Linux
pnpm build:linux            # x86_64 Linux

# Windows
pnpm build:windows          # x86_64 Windows
```

**Note:** Platform-specific builds should be run on the target platform for best compatibility.

## Linux Build (Detailed)

### Prerequisites

**System Dependencies:** Follow the [Tauri Linux Prerequisites](https://tauri.app/start/prerequisites/#linux) for your distribution to install required development libraries (WebKit2GTK, GTK, etc.)

### Build Process

1. **Install Dependencies:**
   ```bash
   pnpm install
   ```

2. **Build Frontend Assets:**
   ```bash
   pnpm build-only
   ```

3. **Run Build:**
   ```bash
   pnpm tauri:build
   ```

3. **Build Outputs:**
   - **Debian Package:** `src-tauri/target/release/bundle/deb/MYCURE_*.deb` (~11MB)

### Installation
```bash
# Debian/Ubuntu
sudo dpkg -i MYCURE_10.0.1_amd64.deb

# Install dependencies if needed
sudo apt-get install -f
```

### Troubleshooting

**Build fails with "system library not found" errors:**
- Install missing development libraries (see [Tauri Linux Prerequisites](https://tauri.app/start/prerequisites/#linux))
- Verify `pkg-config` can find the libraries: `pkg-config --libs --cflags webkit2gtk-4.1`

**Debian package installation issues:**
- Install missing dependencies: `sudo apt-get install -f`
- Check system compatibility: requires Ubuntu 20.04+ or equivalent Debian version

## macOS Build

### Prerequisites

**System Requirements:**
- Follow [Tauri macOS Prerequisites](https://tauri.app/start/prerequisites/#macos) for complete setup
- Key requirements: Xcode Command Line Tools, Rust toolchain, Node.js/pnpm

**Essential Dependencies:**
```bash
# Install Xcode Command Line Tools (if not already installed)
xcode-select --install

# Verify installation
xcode-select -p   # Should show: /Applications/Xcode.app/Contents/Developer
```

**Architecture Support:**
- **Apple Silicon (M1/M2/M3):** Native ARM64 builds
- **Intel Macs:** x86_64 builds

### Build Process

1. **Install Dependencies:**
   ```bash
   pnpm install
   ```

2. **Verify Environment:**
   ```bash
   # Check Rust installation
   rustc --version

   # Check target support
   rustup target list --installed

   # Add targets if missing
   rustup target add aarch64-apple-darwin     # Apple Silicon
   rustup target add x86_64-apple-darwin      # Intel
   ```

3. **Configure Git (Recommended):**
   ```bash
   # Ensure consistent line endings for cross-platform development
   git config core.autocrlf false
   ```

4. **Build Frontend Assets:**
   ```bash
   pnpm build-only
   ```

5. **Run Build:**
   ```bash
   # Platform-specific builds
   pnpm build:mac-arm      # Apple Silicon only
   pnpm build:mac-intel    # Intel only
   ```

   **Expected build time:**
   - **Frontend compilation:** ~30 seconds
   - **Rust compilation:** ~3-5 minutes (first build), ~30 seconds (incremental)
   - **DMG creation:** ~15 seconds

### Build Outputs

**File Locations:**
```
src-tauri/target/release/bundle/
├── macos/
│   └── MYCURE.app/                    # macOS app bundle (~25MB)
└── dmg/
    └── MYCURE_10.0.1_aarch64.dmg      # DMG installer (~47MB)
```

**App Bundle Features:**
- Native macOS application format
- Integrated with macOS Launch Services
- Supports file associations and URL schemes
- Retina display optimized
- Code signing ready

**DMG Installer Features:**
- Custom MYCURE-branded background image
- Drag-to-Applications folder setup
- Optimized window positioning and sizing
- macOS installer conventions compliance

### Installation

**For End Users:**
```bash
# Mount and install from DMG
open MYCURE_10.0.1_aarch64.dmg
# Drag MYCURE.app to Applications folder

# Or direct installation
cp -R MYCURE.app /Applications/
```

**For Development:**
```bash
# Run app bundle directly
open ./src-tauri/target/release/bundle/macos/MYCURE.app

# Or from command line
./src-tauri/target/release/bundle/macos/MYCURE.app/Contents/MacOS/MYCURE
```

### DMG Customization

The DMG installer uses a custom background and positioning configured in `src-tauri/tauri.conf.json`:

```json
{
  "bundle": {
    "macOS": {
      "dmg": {
        "background": "resources/dmg-background.png",
        "windowSize": { "width": 660, "height": 401 },
        "appPosition": { "x": 180, "y": 200 },
        "applicationFolderPosition": { "x": 480, "y": 200 }
      }
    }
  }
}
```

**Background Image:** Located at `src-tauri/resources/dmg-background.png` (660x401px)

### Code Signing & Notarization

**Development Signing:**
```bash
# List available signing identities
security find-identity -p codesigning -v

# Build with signing (when certificates are configured)
pnpm build:mac  # Uses configured signing identity
```

**Distribution Setup:**
- Apple Developer Account required for distribution
- Configure signing identity in `tauri.conf.json`
- Set up notarization credentials for Gatekeeper compliance

For details, see [Tauri macOS Signing Documentation](https://tauri.app/distribute/sign/macos/)

### Troubleshooting

**"xcode-select: command not found"**
```bash
# Install Xcode Command Line Tools
xcode-select --install

# Accept license if needed
sudo xcodebuild -license accept
```

**Rust target not found**
```bash
# Add missing targets
rustup target add aarch64-apple-darwin x86_64-apple-darwin

# Update Rust if targets still missing
rustup update
```

**"App is damaged" error on other Macs**
- Code signing required for distribution to other machines
- For development, disable Gatekeeper temporarily:
  ```bash
  sudo spctl --master-disable  # Disable Gatekeeper (not recommended for production)
  ```

**Performance issues on Apple Silicon**
- Ensure building natively on Apple Silicon for best performance
- Cross-compilation from Intel to ARM64 may result in slower builds

### Development Workflow

**Development Server:**
```bash
pnpm tauri:dev
```
- Starts frontend dev server (http://localhost:1420)
- Opens native macOS window with hot reload
- Supports macOS-specific features (menu bar, dock integration)

**Production Testing:**
```bash
# Build and test app bundle
pnpm build:mac

# Test the built application
open ./src-tauri/target/release/bundle/macos/MYCURE.app

# Test DMG installer
open ./src-tauri/target/release/bundle/dmg/MYCURE_*.dmg
```

**Distribution:**
- Copy DMG to shared location: `/Users/Shared/` (local testing)
- Upload to distribution platform or internal file server
- For App Store distribution, see [Tauri App Store Guide](https://tauri.app/distribute/app-store/)

## Windows Build

### Prerequisites

**System Requirements:**
- Follow [Tauri Windows Prerequisites](https://tauri.app/start/prerequisites/#windows) for complete setup
- Key requirements: Microsoft Visual Studio C++ Build Tools, Rust, WebView2 Runtime

### Build Process

1. **Install Dependencies:**
   ```bash
   pnpm install
   ```

2. **Verify Environment:**
   ```bash
   # Check Rust installation
   cargo --version

   # Check build tools
   where.exe cl   # Should find MSVC compiler
   ```

3. **Configure Git (Recommended):**
   ```bash
   # Set global line ending preference for cross-platform development
   git config --global core.autocrlf false
   ```

4. **Build Frontend Assets:**
   ```bash
   pnpm build-only
   ```

5. **Run Build:**
   ```bash
   pnpm build:windows
   ```

   **Expected build time:** ~4-5 minutes
   **Frontend compilation:** ~30 seconds
   **Rust compilation:** ~3-4 minutes (first build downloads/compiles 300+ crates)

### Build Outputs

**File Locations:**
- Main executable: `src-tauri/target/x86_64-pc-windows-msvc/release/app.exe` (~21MB)
- MSI installer: `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/msi/MYCURE_*.msi` (~10MB)

**Installer Features:**
- MSI format for enterprise deployment
- Group Policy support
- Windows Add/Remove Programs integration
- Digital signature ready

### Installation

**For End Users:**
```powershell
# Run MSI installer (GUI)
.\MYCURE_10.0.1_x64_en-US.msi

# Or silent installation
msiexec /i MYCURE_10.0.1_x64_en-US.msi /quiet
```

**For Development:**
```bash
# Run executable directly
./src-tauri/target/x86_64-pc-windows-msvc/release/app.exe
```

### Configuration Options

**Bundle Targets:**
The `tauri.conf.json` can be configured for different installer types:
```json
{
  "bundle": {
    "targets": "all",        // Creates both MSI and NSIS
    "targets": ["msi"],      // MSI only (enterprise-preferred)
    "targets": ["nsis"]      // NSIS only (setup.exe style)
  }
}
```

### Troubleshooting

**"cargo: command not found"**
```bash
# Add Rust to PATH (if installed via rustup)
echo 'export PATH="$HOME/.cargo/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc

# Or install Rust via winget
winget install Rustlang.Rustup
```

**Build fails with "MSVC not found"**
- Install Microsoft Visual Studio C++ Build Tools
- Ensure VBSCRIPT Windows feature is enabled (required for MSI generation)
- Restart terminal after installation

**Line ending warnings**
```bash
# Configure Git to preserve LF line endings
git config --global core.autocrlf false
git restore <file>   # Reset any converted files
```

**Slow build performance**
- First builds are slow due to Rust dependency compilation (~300 crates)
- Subsequent builds are much faster thanks to incremental compilation
- Use `cargo clean` if builds become corrupted
- Pre-build frontend assets with `pnpm build-only` to save time

**WebView2 Issues**
- WebView2 Runtime is pre-installed on Windows 11
- For Windows 10, download from Microsoft's WebView2 page
- No manual installation usually needed for development

### Development Workflow

**Development Server:**
```bash
pnpm tauri:dev
```
- Starts frontend dev server (http://localhost:1420)
- Opens Tauri development window with hot reload
- Changes trigger automatic rebuilds

**Production Testing:**
```bash
# Build and test installer
pnpm build:windows

# Install and test the MSI
./src-tauri/target/x86_64-pc-windows-msvc/release/bundle/msi/MYCURE_*.msi
```

**Distribution:**
- Copy MSI installer to shared location
- Windows Public Downloads: `C:\Users\Public\Downloads\`
- Enterprise deployment via Group Policy or System Center

## Building on CI/Remote Systems (SSH)

### Overview

When building Tauri applications on remote systems via SSH or in CI/CD environments, DMG creation on macOS may fail with the error:
```
failed to bundle project: error running bundle_dmg.sh
```

This occurs because the DMG bundling process uses AppleScript for visual customization (backgrounds, icon positioning), which requires access to the macOS WindowServer (GUI). SSH sessions and CI environments typically don't have GUI access.

### Solution

Tauri's bundler automatically detects CI environments and skips GUI operations when the `CI` environment variable is set to `"true"`:

```bash
# Build with CI mode enabled
CI=true pnpm build:mac-arm      # Apple Silicon
CI=true pnpm build:mac-intel    # Intel Macs
CI=true pnpm tauri:build        # Current platform
```

### How It Works

1. **Tauri checks for `CI=true`** in the environment
2. **Adds `--skip-jenkins` flag** to the bundle_dmg.sh script
3. **Skips AppleScript operations** that require GUI access
4. **Creates a functional DMG** without visual customization

The resulting DMG is fully functional but lacks:
- Custom background image
- Icon positioning
- Window size customization

### CI/CD Platform Examples

#### GitHub Actions
```yaml
# Automatically sets CI=true
runs-on: macos-latest
steps:
  - run: pnpm install
  - run: pnpm tauri:build
```

#### SSH Sessions
```bash
# For SSH builds or custom CI systems
export CI=true
pnpm tauri:build

# Or as a one-liner
CI=true pnpm tauri:build
```

### Troubleshooting

**Build still fails with CI=true**
- Ensure the variable is exported: `export CI=true`
- Check it's exactly `"true"` (case-sensitive)
- Verify with: `echo $CI` before building

**Need visual customization in CI**
- Use GitHub Actions or GitLab CI macOS runners (have GUI access)
- Set up self-hosted runners with GUI access
- Use virtual display solutions (e.g., Xvfb on Linux, but not applicable for macOS)

**Disable CI detection (not recommended)**
```bash
# Forces full DMG creation (will fail without GUI)
TAURI_BUNDLER_DMG_IGNORE_CI=true pnpm tauri:build
```

### Environment Variables Reference

| Variable | Value | Effect |
|----------|-------|--------|
| `CI` | `"true"` | Skips GUI operations in DMG creation |
| `TAURI_BUNDLER_DMG_IGNORE_CI` | `"true"` | Disables CI detection (forces full DMG creation) |

### Notes

- Most CI platforms (GitHub Actions, GitLab CI, Jenkins, CircleCI) automatically set `CI=true`
- The CI check is case-sensitive and must be exactly `"true"`
- DMGs created with `CI=true` are fully functional but lack visual customization
- For production releases requiring visual polish, consider building on a GUI-enabled system

## Build Outputs

### File Locations
All build outputs are located in: `src-tauri/target/{platform}/release/bundle/`

### Output Types by Platform

| Platform | Formats | Description |
|----------|---------|-------------|
| **Linux** | `.deb` | Debian package installer |
| **macOS** | `.dmg` | Disk image installer |
| **Windows** | `.msi` | MSI installer (enterprise-preferred) |

## Asset Management

### Icons
Icons are auto-generated from a source image using Tauri CLI:

```bash
# Generate all platform icons from source
pnpm tauri icon path/to/icon.png

# Requirements: Square PNG image (1024x1024 recommended)
```

**Generated icons include:**
- PNG files for various sizes
- `.ico` for Windows
- `.icns` for macOS
- Mobile app icons (Android/iOS variants)

### DMG Background (macOS)
Custom DMG background image located at: `src-tauri/resources/dmg-background.png`

Configuration in `src-tauri/tauri.conf.json`:
```json
{
  "bundle": {
    "macOS": {
      "dmg": {
        "background": "resources/dmg-background.png",
        "windowSize": { "width": 660, "height": 401 },
        "appPosition": { "x": 180, "y": 200 },
        "applicationFolderPosition": { "x": 480, "y": 200 }
      }
    }
  }
}
```

## Development

### Hot Reload Development
```bash
pnpm tauri:dev
```
This starts both the frontend dev server and Tauri app with hot reload.

### Frontend Only Development
```bash
pnpm dev
```
For UI development without the desktop shell.

### Configuration Files
- **`tauri.conf.json`**: Main Tauri configuration
- **`Cargo.toml`**: Rust dependencies and build settings
- **`package.json`**: Frontend dependencies and build scripts
- **`capabilities/default.json`**: Tauri permissions and security configuration
- **`Info.plist`**: macOS-specific permissions and app descriptions

## Environment Variables

### Development & Build Variables

**CI** - Headless Environment Flag
```bash
# Enable CI mode for DMG creation without GUI
CI=true pnpm tauri:build
```

### Usage Examples

**Local Development:**
```bash
# Build frontend assets
pnpm build-only

# Build desktop application
pnpm tauri:build
```

**CI/CD Pipeline:**
```bash
# Build frontend assets first
pnpm build-only

# Build desktop app in CI environment
CI=true pnpm tauri:build
```

### GitHub Actions Integration

**Environment Variables for Signing/Notarization:**
- `TAURI_SIGNING_PRIVATE_KEY` - Tauri update signing key
- `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` - Key password
- `APPLE_SIGNING_IDENTITY` - Apple Developer ID certificate
- `APPLE_CERTIFICATE` - Apple certificate (base64)
- `APPLE_CERTIFICATE_PASSWORD` - Certificate password
- `APPLE_ID` - Apple ID for notarization
- `APPLE_PASSWORD` - App-specific password
- `APPLE_TEAM_ID` - Apple Developer Team ID

**Workflow Configuration:**
```yaml
# Build frontend assets in a separate step
steps:
  - run: pnpm build-only
  - run: pnpm tauri:build
    env:
      CI: false  # Enable DMG styling if GUI available
```

## Useful Resources

- **[Tauri Documentation](https://tauri.app/)**
- **[Tauri API Reference](https://tauri.app/reference/javascript/api/)**
- **[Tauri GitHub Discussions](https://github.com/tauri-apps/tauri/discussions)**
- **[Rust Documentation](https://doc.rust-lang.org/)**

## Notes

- **Frontend assets must be built before running Tauri build** - use `pnpm build-only` first
- Cross-compilation is not recommended - build on target platforms for best compatibility
- Icon generation requires a square PNG source image
- DMG customization only applies to macOS builds
- Development builds are significantly larger than release builds
- For CI/CD pipelines, build frontend assets in a separate step for better control and caching

---

*For platform-specific issues or detailed setup questions, consult the official Tauri documentation or reach out to the development team.*
