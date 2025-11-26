#!/usr/bin/env node

/**
 * Cross-platform Tauri asset publisher
 * Uploads build artifacts to remote server and generates latest.json for auto-updater
 */

import fs from 'fs/promises';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration with defaults
const config = {
  REMOTE_USER: process.env.PUBLISH_REMOTE || 'app@downloads.mycure.md',
  REMOTE_URL: process.env.PUBLISH_URL || 'https://downloads.mycure.md',
  BASE_PATH: process.env.PUBLISH_BASE || 'downloads/',
  RELEASE_NOTES: '',
};

// Platform and architecture detection
function detectPlatform() {
  const platform = process.platform === 'win32' ? 'windows' :
                   process.platform === 'darwin' ? 'darwin' :
                   'linux';

  const arch = process.arch === 'x64' ? 'x86_64' :
               process.arch === 'arm64' ? 'aarch64' :
               process.arch === 'ia32' ? 'i686' :
               process.arch;

  return { platform, arch };
}

// Parse command-line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {};

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--remote' && args[i + 1]) {
      config.REMOTE_USER = args[++i];
    } else if (args[i] === '--url' && args[i + 1]) {
      config.REMOTE_URL = args[++i];
    } else if (args[i] === '--base' && args[i + 1]) {
      config.BASE_PATH = args[++i];
    } else if (args[i] === '--notes' && args[i + 1]) {
      config.RELEASE_NOTES = args[++i];
    } else if (args[i] === '--arch' && args[i + 1]) {
      options.forceArch = args[++i];
    } else if (args[i] === '--help' || args[i] === '-h') {
      console.log(`
Usage: node publish.js [options]

Options:
  --remote <user@host>  Remote SSH destination (default: app@downloads.mycure.md)
  --url <url>           Base URL for downloads (default: https://downloads.mycure.md)
  --base <path>         Base path on remote (default: downloads/)
  --notes <text>        Release notes for latest.json
  --arch <arch>         Force specific architecture (e.g., aarch64, x86_64)
  --help                Show this help message

Environment variables:
  PUBLISH_REMOTE        Same as --remote
  PUBLISH_URL           Same as --url
  PUBLISH_BASE          Same as --base
`);
      process.exit(0);
    }
  }

  return options;
}

// Read version from tauri.conf.json
async function getVersion() {
  const configPath = path.join(__dirname, 'src-tauri', 'tauri.conf.json');
  const configContent = await fs.readFile(configPath, 'utf8');
  const config = JSON.parse(configContent);
  return config.version;
}

// Find build artifacts based on platform
async function findArtifacts(platform, arch, version) {
  const bundlePath = path.join(__dirname, 'src-tauri', 'target', 'release', 'bundle');
  const artifacts = {
    installers: [],
    updateBundle: null,
    signature: null
  };

  try {
    if (platform === 'darwin') {
      // macOS: DMG installer and .app.tar.gz update bundle
      const dmgPath = path.join(bundlePath, 'dmg');
      const macosPath = path.join(bundlePath, 'macos');

      // Find DMG installer
      const dmgFiles = await fs.readdir(dmgPath).catch(() => []);
      const dmgFile = dmgFiles.find(f => f.endsWith('.dmg') && f.includes(arch === 'aarch64' ? 'aarch64' : 'x64'));
      if (dmgFile) {
        artifacts.installers.push(path.join(dmgPath, dmgFile));
      }

      // Find update bundle and signature
      const macosFiles = await fs.readdir(macosPath).catch(() => []);
      const tarGz = macosFiles.find(f => f.endsWith('.app.tar.gz') && !f.endsWith('.sig'));
      const tarGzSig = macosFiles.find(f => f.endsWith('.app.tar.gz.sig'));

      if (tarGz) {
        artifacts.updateBundle = path.join(macosPath, tarGz);
      }
      if (tarGzSig) {
        artifacts.signature = path.join(macosPath, tarGzSig);
      }
    } else if (platform === 'linux') {
      // Linux: DEB installer and AppImage update bundle
      const debPath = path.join(bundlePath, 'deb');
      const appImagePath = path.join(bundlePath, 'appimage');

      // Find DEB installer
      const debFiles = await fs.readdir(debPath).catch(() => []);
      const debFile = debFiles.find(f => f.endsWith('.deb'));
      if (debFile) {
        artifacts.installers.push(path.join(debPath, debFile));
      }

      // Find AppImage and signature
      const appImageFiles = await fs.readdir(appImagePath).catch(() => []);
      const appImage = appImageFiles.find(f => f.endsWith('.AppImage') && !f.endsWith('.sig'));
      const appImageSig = appImageFiles.find(f => f.endsWith('.AppImage.sig'));

      if (appImage) {
        artifacts.updateBundle = path.join(appImagePath, appImage);
        artifacts.installers.push(path.join(appImagePath, appImage)); // AppImage is also an installer
      }
      if (appImageSig) {
        artifacts.signature = path.join(appImagePath, appImageSig);
      }
    } else if (platform === 'windows') {
      // Windows: MSI and NSIS installers
      const msiPath = path.join(bundlePath, 'msi');
      const nsisPath = path.join(bundlePath, 'nsis');

      // Find MSI installer and signature
      const msiFiles = await fs.readdir(msiPath).catch(() => []);
      const msiFile = msiFiles.find(f => f.endsWith('.msi') && !f.endsWith('.sig'));
      const msiSig = msiFiles.find(f => f.endsWith('.msi.sig'));

      if (msiFile) {
        artifacts.installers.push(path.join(msiPath, msiFile));
        artifacts.updateBundle = path.join(msiPath, msiFile); // MSI is used for updates
      }
      if (msiSig) {
        artifacts.signature = path.join(msiPath, msiSig);
      }

      // Find NSIS installer
      const nsisFiles = await fs.readdir(nsisPath).catch(() => []);
      const exeFile = nsisFiles.find(f => f.endsWith('-setup.exe'));
      if (exeFile) {
        artifacts.installers.push(path.join(nsisPath, exeFile));
      }
    }
  } catch (error) {
    console.error('Error finding artifacts:', error);
  }

  return artifacts;
}

// Generate latest.json content
async function generateLatestJson(version, updateBundleUrl, signaturePath) {
  const latest = {
    version,
    pub_date: new Date().toISOString(),
    url: updateBundleUrl
  };

  // Add signature if available
  if (signaturePath) {
    try {
      const signature = await fs.readFile(signaturePath, 'utf8');
      latest.signature = signature.trim();
    } catch (error) {
      console.warn('Warning: Could not read signature file:', error.message);
    }
  }

  // Add notes if provided
  if (config.RELEASE_NOTES) {
    latest.notes = config.RELEASE_NOTES;
  }

  return JSON.stringify(latest, null, 2);
}

// Upload files using rsync or scp
async function uploadFiles(files, remotePath) {
  const remote = `${config.REMOTE_USER}:${remotePath}`;

  // Check if rsync is available
  let useRsync = true;
  try {
    await execAsync('rsync --version');
  } catch {
    useRsync = false;
    console.log('rsync not found, falling back to scp');
  }

  // Create remote directory
  const mkdirCmd = `ssh ${config.REMOTE_USER} "mkdir -p ${remotePath}"`;
  console.log(`Creating remote directory: ${remotePath}`);
  try {
    await execAsync(mkdirCmd);
  } catch (error) {
    console.error('Failed to create remote directory:', error.message);
  }

  // Upload each file
  for (const file of files) {
    if (!file) continue;

    const fileName = path.basename(file);
    console.log(`Uploading ${fileName}...`);

    let cmd;
    if (useRsync) {
      cmd = `rsync -avz --progress "${file}" "${remote}/"`;
    } else {
      cmd = `scp "${file}" "${remote}/"`;
    }

    try {
      const { stdout, stderr } = await execAsync(cmd);
      if (stdout) console.log(stdout);
      if (stderr) console.error(stderr);
    } catch (error) {
      console.error(`Failed to upload ${fileName}:`, error.message);
      throw error;
    }
  }
}

// Main function
async function main() {
  try {
    console.log('🚀 Tauri Asset Publisher\n');

    // Parse arguments
    const options = parseArgs();

    // Detect platform
    const { platform, arch } = detectPlatform();
    const targetArch = options.forceArch || arch;
    console.log(`Platform: ${platform}_${targetArch}`);

    // Get version
    const version = await getVersion();
    console.log(`Version: ${version}`);

    // Find artifacts
    console.log('\n📦 Finding build artifacts...');
    const artifacts = await findArtifacts(platform, targetArch, version);

    if (!artifacts.updateBundle && artifacts.installers.length === 0) {
      console.error('❌ No build artifacts found!');
      console.log('Make sure to run "pnpm tauri:build" first');
      process.exit(1);
    }

    console.log('Found:');
    artifacts.installers.forEach(f => console.log(`  - Installer: ${path.basename(f)}`));
    if (artifacts.updateBundle) console.log(`  - Update bundle: ${path.basename(artifacts.updateBundle)}`);
    if (artifacts.signature) console.log(`  - Signature: ${path.basename(artifacts.signature)}`);

    // Prepare remote paths
    const platformPath = `${platform}_${targetArch}`;
    const remotePath = path.posix.join(config.BASE_PATH, 'dentalemonapp', 'desktop', platformPath);

    // Generate latest.json
    if (artifacts.updateBundle) {
      console.log('\n📝 Generating latest.json...');
      const updateBundleName = path.basename(artifacts.updateBundle);
      const updateBundleUrl = `${config.REMOTE_URL}/dentalemonapp/desktop/${platformPath}/${updateBundleName}`;
      const latestJson = await generateLatestJson(version, updateBundleUrl, artifacts.signature);

      // Save latest.json locally
      const latestJsonPath = path.join(path.dirname(artifacts.updateBundle), 'latest.json');
      await fs.writeFile(latestJsonPath, latestJson);
      console.log('Generated latest.json with URL:', updateBundleUrl);

      // Add to upload list
      artifacts.installers.push(latestJsonPath);
    }

    // Upload all files
    console.log(`\n📤 Uploading to ${config.REMOTE_USER}:${remotePath}`);
    const allFiles = [
      ...artifacts.installers,
      artifacts.updateBundle,
      artifacts.signature
    ].filter(Boolean);

    await uploadFiles(allFiles, remotePath);

    console.log('\n✅ Publishing complete!');
    console.log(`\n📎 Assets available at:`);
    console.log(`   ${config.REMOTE_URL}/dentalemonapp/desktop/${platformPath}/`);

  } catch (error) {
    console.error('\n❌ Publishing failed:', error.message);
    process.exit(1);
  }
}

// Run the main function
main();
