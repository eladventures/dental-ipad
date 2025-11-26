import { createAuthClient } from "better-auth/react"
import {
    apiKeyClient,
    emailOTPClient,
    genericOAuthClient,
    magicLinkClient,
    passkeyClient,
    twoFactorClient,
} from "better-auth/client/plugins"
import type { AuthClient } from "better-auth/react"

// Global auth client instance (initialized by boot/01.sdk.ts with runtime config)
let _authClient: AuthClient | null = null;

/**
 * Initialize the auth client with runtime API URL
 * Called by boot/01.sdk.ts during app initialization
 */
export function initAuthClient(apiBaseUrl: string): AuthClient {
  // Convert relative URLs to absolute URLs for Better Auth
  // Better Auth requires absolute URLs with protocol
  const absoluteApiUrl = apiBaseUrl.startsWith('/')
    ? `${window.location.origin}${apiBaseUrl}`
    : apiBaseUrl;

  _authClient = createAuthClient({
    baseURL: `${absoluteApiUrl}/auth`,
    fetchOptions: {
      credentials: "include", // Send cookies with all auth requests
    },
    plugins: [
      apiKeyClient(),
      passkeyClient(),
      genericOAuthClient(),
      magicLinkClient(),
      emailOTPClient(),
      twoFactorClient(),
    ],
  });

  console.log('[Auth] Initialized Better-Auth client with baseURL:', `${absoluteApiUrl}/auth`);
  return _authClient;
}

/**
 * Get the initialized auth client
 * Throws error if called before initialization
 */
export function getAuthClient(): AuthClient {
  if (!_authClient) {
    throw new Error('[Auth] Auth client not initialized. Call initAuthClient() first during app boot.');
  }
  return _authClient;
}

// Export authClient for backward compatibility (lazy getter)
export const authClient = new Proxy({} as AuthClient, {
  get(target, prop) {
    return getAuthClient()[prop as keyof AuthClient];
  }
});
