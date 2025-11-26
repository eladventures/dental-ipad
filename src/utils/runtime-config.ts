/**
 * Runtime configuration fetcher for dynamic API URL configuration
 */

import { invoke, isTauri  } from '@tauri-apps/api/core';

// Raw response from Tauri invoke or /config.json endpoint
interface RawRuntimeConfig {
  api_url?: string;
  hapihub_url?: string;
}

// Final normalized config exposed to dentalemon app
export interface RuntimeConfig {
  api_url?: string;
}

/**
 * Normalize raw runtime config to final RuntimeConfig
 * Prefers api_url, falls back to hapihub_url
 */
function normalizeRuntimeConfig(raw: RawRuntimeConfig): RuntimeConfig {
  return {
    api_url: raw.api_url || raw.hapihub_url
  };
}

// In-memory cache for runtime config
let configCache: RuntimeConfig | null = null;
let cacheTimestamp: number = 0;
const CACHE_TTL = 30000; // 30 seconds cache TTL

/**
 * Fetches runtime configuration from Tauri command or /config.json with timeout and caching
 * @param timeout - Timeout in milliseconds (default: 2000ms)
 * @returns Promise<RuntimeConfig> - Runtime configuration object
 */
export async function fetchRuntimeConfig(timeout: number = 2000): Promise<RuntimeConfig> {
  // Check cache first
  const now = Date.now();
  if (configCache && (now - cacheTimestamp) < CACHE_TTL) {
    return configCache;
  }

  // Check if running in Tauri using official method
  if (isTauri()) {
    try {
      const rawConfig = await invoke<RawRuntimeConfig>('get_runtime_config');
      const config = normalizeRuntimeConfig(rawConfig);
      configCache = config;
      cacheTimestamp = now;
      console.log('[RuntimeConfig] Fetched from Tauri:', config);
      return config;
    } catch (error) {
      console.warn('[RuntimeConfig] Failed to fetch from Tauri:', error);
      return {};
    }
  }

  // Web-based fetch (for non-Tauri environments)
  try {
    // Create fetch with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await fetch('/config.json', {
      signal: controller.signal,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const rawConfig: RawRuntimeConfig = await response.json();
    const config = normalizeRuntimeConfig(rawConfig);

    // Cache the successful result
    configCache = config;
    cacheTimestamp = now;

    console.log('[RuntimeConfig] Fetched runtime config:', config);
    return config;

  } catch (error) {
    // Log the error but don't throw - we want to fallback gracefully
    if (error instanceof Error && error.name === 'AbortError') {
      console.warn('[RuntimeConfig] Fetch timeout after', timeout, 'ms, using fallback config');
    } else {
      console.warn('[RuntimeConfig] Failed to fetch runtime config:', error, '- using fallback config');
    }

    // Return empty config to trigger fallback behavior
    return {};
  }
}

/**
 * Clears the runtime config cache (useful for testing or forced refresh)
 */
export function clearRuntimeConfigCache(): void {
  configCache = null;
  cacheTimestamp = 0;
}
