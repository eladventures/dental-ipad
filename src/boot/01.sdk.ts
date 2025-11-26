import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import { useAppMeta } from '#/composables/app';
import { createSdk } from '@lfh/sdk/core';
import { createAuthRouteGuards } from '@lfh/sdk/auth';
import { createOrganizationRouteGuards } from '@lfh/sdk/organizations';
import { defineBoot } from './types';
import { createIntercomSupportChatProvider } from '@lfh/sdk/support';
import { fetchRuntimeConfig } from '#/utils/runtime-config';
import { initAuthClient } from '#/react_app/services/auth';
import { MOCK_DATA, MOCK_ITEMS, MOCK_USER, MOCK_ORGANIZATION } from './mock-data';

// Check if we should use mock data (dev mode without explicit backend flag)
const USE_MOCK_DATA = import.meta.env.DEV && !import.meta.env.VITE_USE_BACKEND;

export default defineBoot(async function boot({ app, router }) {
  // fetch runtime config with fallback to app meta
  const runtimeConfig = await fetchRuntimeConfig(2000); // 2 second timeout
  const { name: appName, apiUrl: fallbackApiUrl, intercomAppId } = useAppMeta();

  // use runtime config if available, otherwise fallback to app meta
  const configuredApiUrl = runtimeConfig.api_url || fallbackApiUrl.value;

  // Convert relative URLs to absolute URLs (needed for Better Auth and SDK)
  const finalApiUrl = configuredApiUrl.startsWith('/')
    ? `${window.location.origin}${configuredApiUrl}`
    : configuredApiUrl;

  console.log('[Boot] API URL resolved:', {
    runtime: runtimeConfig.api_url,
    fallback: fallbackApiUrl.value,
    final: finalApiUrl
  });

  // initialize Better-Auth client with runtime API URL
  const authClient = initAuthClient(finalApiUrl);

  // install intercom chat
  const trimmedAppId = intercomAppId.value?.trim();
  console.log('[Boot] Intercom App ID from env:', import.meta.env.VITE_APP_INTERCOM_APP_ID);
  console.log('[Boot] Intercom App ID value (raw):', intercomAppId.value);
  console.log('[Boot] Intercom App ID value (trimmed):', trimmedAppId);

  if (trimmedAppId && trimmedAppId !== 'your_intercom_app_id_here' && trimmedAppId !== '') {
    console.log('[Boot] Creating Intercom provider with app ID:', trimmedAppId);
    app.use(
      createIntercomSupportChatProvider(trimmedAppId, {
        install: false, // Don't auto-install, wait for user authentication
      }),
    );
  } else {
    if (intercomAppId.value === 'your_intercom_app_id_here') {
      console.warn('[Intercom] Using placeholder app ID. Please update VITE_APP_INTERCOM_APP_ID in your .env file with your actual Intercom app ID.');
    } else if (!intercomAppId.value || intercomAppId.value === '') {
      console.warn('[Intercom] No app ID configured. Intercom will not be available.');
    }
  }

  // initialize sdk
  const sdk = createSdk({
    enableWs: true,
    appname: appName.value.toLowerCase().replace(/\s/g, '_'),
    apiUrl: finalApiUrl,
    skipAuth: true, // Use cookie-based auth instead of JWT Bearer tokens
    credentials: 'include', // Send cookies with all requests
    getUserFromSession: async () => {
      // Extract user data from Better Auth session
      const { data: session } = await authClient.getSession();
      if (!session?.user) return null;

      // Query the actual account from the backend using the SDK
      try {
        const account = await sdk.get('accounts', session.user.id);

        // Return null if account doesn't have required uid
        if (!account?.uid) return null;

        // Map account to the format SDK expects (matching loadUser format)
        return {
          uid: account.uid,
          email: account.email,
          isEmailVerified: !!account.isEmailVerified,
          isFirstLogin: !!account.isFirstLogin,
          isServiceAccount: !!account.isServiceAccount,
          sex: account.sex || null,
          avatar: account.picURL || session.user.image,
          name: {
            firstName: account.name?.firstName || 'Anonymous',
            middleName: account.name?.middleName || '',
            lastName: account.name?.lastName || 'User',
          },
        };
      } catch (error) {
        console.error('[SDK] Failed to fetch account from session:', error);
        return null;
      }
    },
    log: (...args: any[]) =>
      !globalThis.localStorage.getItem('debug') ? null : console.log(...args),
  });

  // Add mock data interceptor for development without backend
  if (USE_MOCK_DATA) {
    console.log('[Mock Mode] Enabled - Using mock data instead of real API');
    console.log('[Mock Mode] To disable: Set VITE_USE_BACKEND=true in .env');

    // Store original SDK methods
    const originalList = sdk.list.bind(sdk);
    const originalGet = sdk.get.bind(sdk);
    const originalCurrentUser = sdk.currentUser.bind(sdk);
    const originalFind = (sdk as any).find?.bind(sdk);

    // Override list method to return mock data
    sdk.list = async (service: string, query?: any) => {
      if (MOCK_DATA[service]) {
        console.log(`[Mock] list('${service}') → ${MOCK_DATA[service].length} items`);
        return {
          data: MOCK_DATA[service],
          total: MOCK_DATA[service].length,
          skip: 0,
          limit: MOCK_DATA[service].length,
        };
      }
      // Return empty data instead of failing for unmocked services
      console.log(`[Mock] list('${service}') → No mock data, returning empty`);
      return { data: [], total: 0, skip: 0, limit: 10 };
    };

    // Override find method if it exists (some SDKs use find instead of list)
    if ((sdk as any).find) {
      (sdk as any).find = async (service: string, query?: any) => {
        if (MOCK_DATA[service]) {
          console.log(`[Mock] find('${service}') → ${MOCK_DATA[service].length} items`);
          return {
            data: MOCK_DATA[service],
            total: MOCK_DATA[service].length,
            skip: 0,
            limit: MOCK_DATA[service].length,
          };
        }
        console.log(`[Mock] find('${service}') → No mock data, returning empty`);
        return { data: [], total: 0, skip: 0, limit: 10 };
      };
    }

    // Override get method to return mock items
    // Handles multiple patterns:
    // 1. sdk.get('service', 'id', query) - standard pattern
    // 2. sdk.get('service/id', query) - useServiceItem pattern with ID in path
    // 3. sdk.get('service', { filters }) - useServiceItem pattern with query object (returns first match)
    sdk.get = async (serviceOrPath: string, idOrQuery?: string | object, query?: any) => {
      let service = serviceOrPath;
      let id: string | undefined;
      let filterQuery: object | undefined;

      // Check if service contains an ID (e.g., 'medical-encounters/encounter-id')
      if (serviceOrPath.includes('/')) {
        const parts = serviceOrPath.split('/');
        service = parts[0];
        id = parts.slice(1).join('/'); // Handle nested paths
      } else if (typeof idOrQuery === 'string') {
        id = idOrQuery;
      } else if (typeof idOrQuery === 'object' && idOrQuery !== null) {
        // Query object passed - extract id if present, otherwise use as filter
        if ((idOrQuery as any).id) {
          id = (idOrQuery as any).id;
        } else {
          filterQuery = idOrQuery;
        }
      }

      // If we have an ID, look it up directly
      if (id && MOCK_ITEMS[service]?.[id]) {
        console.log(`[Mock] get('${service}', '${id}') → Found mock item`);
        return MOCK_ITEMS[service][id];
      }
      if (id && MOCK_DATA[service]) {
        const item = MOCK_DATA[service].find((item: any) => item.id === id || item._id === id);
        if (item) {
          console.log(`[Mock] get('${service}', '${id}') → Found in mock list`);
          return item;
        }
      }

      // If we have a filter query, search in MOCK_DATA and return first match
      if (filterQuery && MOCK_DATA[service]) {
        // Simple filter matching - just return first item (mock doesn't do real filtering)
        console.log(`[Mock] get('${service}', query) → Returning first item (filter not supported in mock)`);
        return MOCK_DATA[service][0] || null;
      }

      // No match found
      if (id) {
        console.log(`[Mock] get('${service}', '${id}') → No mock data, returning null`);
      }
      return null;
    };

    // Override currentUser to return mock user
    sdk.currentUser = async () => {
      console.log('[Mock] currentUser() → Returning mock user');
      return MOCK_USER as any;
    };

    // Set active organization directly if the SDK supports it
    if (typeof (sdk as any).setActiveOrganization === 'function') {
      console.log('[Mock] Setting active organization...');
      (sdk as any).setActiveOrganization({ ...MOCK_ORGANIZATION, type: 'facility', _ch: true });
    }

    // Override activeOrganization$ reactive reference if it exists
    if ((sdk as any).activeOrganization$) {
      (sdk as any).activeOrganization$.value = { ...MOCK_ORGANIZATION, type: 'facility', _ch: true };
      console.log('[Mock] Set activeOrganization$ to mock org');
    }

    // Override activeMembership$ reactive reference if it exists
    if ((sdk as any).activeMembership$) {
      (sdk as any).activeMembership$.value = MOCK_DATA['organization-members'][0];
      console.log('[Mock] Set activeMembership$ to mock membership');
    }
  }

  app.use(sdk);

  // add ?magicLinkToken catcher
  router.beforeEach(
    async (
      to: RouteLocationNormalized,
      from: RouteLocationNormalized,
      next: NavigationGuardNext,
    ) => {
      const magicLinkToken = to.query.magicLinkToken;
      if (!magicLinkToken) return next();
      // check if already authenticated
      const currentUser = await sdk.currentUser();
      if (currentUser?.uid) return next();
      // verify magic link token
      try {
        const { data, error } = await authClient.magicLink.verify({
          query: {
            token: magicLinkToken as string,
            // Don't provide callbackURL - we'll handle navigation ourselves
          },
        });

        if (error) {
          throw new Error(error.message || 'Magic link verification failed');
        }

        console.log('[Magic Link] Successfully verified and authenticated user');

        // Remove token from URL and proceed to intended route
        const { magicLinkToken: _, ...cleanQuery } = to.query;
        next({ ...to, query: cleanQuery, replace: true });
      } catch (error) {
        console.error('[Magic Link] Verification failed:', error);
        next({
          name: 'forbidden',
          query: {
            reason: 'Failed to authenticate with magic link',
          },
        });
      }
    },
  );

  // setup nav guards
  // TODO: Temporarily disabled for UI testing without backend
  // app.use(createAuthRouteGuards({ router }));
  // app.use(
  //   createOrganizationRouteGuards({
  //     router,
  //     onboardOrganizationRoute: { name: 'onboarding-setup' },
  //   }),
  // );
});
