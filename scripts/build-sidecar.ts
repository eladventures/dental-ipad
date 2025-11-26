#!/usr/bin/env bun

import { spawn } from "bun";
import { existsSync } from "fs";
import { mkdir, copyFile } from "fs/promises";
import { join } from "path";

async function buildSidecar() {
  console.log("Building maestro sidecar...");

  // Change to maestro service directory (services is at monorepo root)
  const maestroDir = join(import.meta.dir, "../../../services/maestro");
  
  if (!existsSync(maestroDir)) {
    console.error(`Error: maestro directory not found at ${maestroDir}`);
    process.exit(1);
  }

  // Build maestro for current platform
  console.log("Running cargo build --release...");
  const buildProc = spawn({
    cmd: ["cargo", "build", "--release"],
    cwd: maestroDir,
    stdout: "inherit",
    stderr: "inherit",
  });

  const buildResult = await buildProc.exited;
  if (buildResult !== 0) {
    console.error("Failed to build maestro");
    process.exit(buildResult);
  }

  // Get current target triple
  console.log("Detecting Rust target triple...");
  const rustcProc = spawn({
    cmd: ["rustc", "-vV"],
    stdout: "pipe",
  });

  await rustcProc.exited;
  const output = await new Response(rustcProc.stdout).text();
  const hostLine = output.split("\n").find((line) => line.startsWith("host:"));
  
  if (!hostLine) {
    console.error("Failed to detect Rust target triple");
    process.exit(1);
  }

  const target = hostLine.split(":")[1].trim();
  console.log(`Detected target: ${target}`);

  // Determine binary name (Windows has .exe extension)
  const binaryName = process.platform === "win32" ? "maestro.exe" : "maestro";
  const sourcePath = join(maestroDir, "target", "release", binaryName);

  if (!existsSync(sourcePath)) {
    console.error(`Error: Built binary not found at ${sourcePath}`);
    process.exit(1);
  }

  // Create binaries directory if it doesn't exist
  const binariesDir = join(import.meta.dir, "../src-tauri/binaries");
  await mkdir(binariesDir, { recursive: true });

  // Copy with platform-specific suffix
  const destPath = join(binariesDir, `maestro-${target}${process.platform === "win32" ? ".exe" : ""}`);
  await copyFile(sourcePath, destPath);

  console.log(`✅ Built maestro for ${target}`);
  console.log(`   Copied to: ${destPath}`);
}

buildSidecar().catch((error) => {
  console.error("Build failed:", error);
  process.exit(1);
});
