import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import { useSdk } from '@lfh/sdk/core';
import { defineBoot } from './types';
import { useActiveOrganization } from '@lfh/sdk/organizations';

// Check if we're in mock mode (dev without backend)
const USE_MOCK_DATA = import.meta.env.DEV && !import.meta.env.VITE_USE_BACKEND;

/**
 * Onboarding Route Guard
 *
 * Ensures users complete onboarding before accessing the app.
 * If onboarding is incomplete, redirects to /onboarding/setup.
 */
export default defineBoot(function boot({ router }) {
  router.beforeEach(
    async (
      to: RouteLocationNormalized,
      from: RouteLocationNormalized,
      next: NavigationGuardNext,
    ) => {
      // In mock mode, skip onboarding check entirely
      if (USE_MOCK_DATA) {
        return next();
      }

      // Skip check if route doesn't require onboarding completion
      if (!to.matched.some(record => record.meta.requiresOnboardingComplete)) {
        return next();
      }

      // Skip check for onboarding routes themselves
      if (to.path.startsWith('/onboarding')) {
        return next();
      }

      try {
        // Get active organization from the reactive composable
        const sdk = useSdk();
        const activeOrg = useActiveOrganization();

        // Ensure we have an active organization
        if (!activeOrg.value) {
          await sdk.activeOrganization();
        }

        // Check if onboarding is complete by verifying organization and membership exist
        // This is more reliable than checking completedAt metadata flag,
        // especially for existing users who never went through this onboarding flow
        const isOnboardingComplete = !!activeOrg.value?.id;

        if (!isOnboardingComplete) {
          return next({
            name: 'onboarding-setup',
            query: { redirect: to.fullPath },
          });
        }

        // Onboarding complete, allow access
        return next();
      } catch (error) {
        console.error('[Onboarding Guard] Error checking onboarding status:', error);
        // On error, allow access (fail open to prevent blocking legitimate users)
        return next();
      }
    },
  );
});
