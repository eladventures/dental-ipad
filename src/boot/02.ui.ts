import { useAppMeta } from '#/composables/app';
import { useSdk } from '@lfh/sdk/core';
import { useAuth } from '@lfh/sdk/auth';
import { useAsset } from '#/composables/assets';
import { defineBoot } from './types';
import { inject } from 'vue';
import { SUPPORT_CHAT_PROVIDER_SYMBOL } from '@lfh/sdk/support';
import { usePasswordStrength } from '#/composables/password-strength';
import { useOtpAuth } from '#/composables/auth';
import packageJson from '../../package.json';


function hasRouteWithPathOrName(router: any, ...pathOrNames: string[]) {
  return pathOrNames.some(p => router.hasRoute(p));
}

export default defineBoot(function boot({ app, router }) {
  // app meta
  const { links: appLinks } = useAppMeta();

  // initialize sdk
  const sdk = app.runWithContext(() => useSdk()) as any;

  // helpers
  const { signout } = useAuth(sdk);
  const { signinWithOtp } = app.runWithContext(() => useOtpAuth());

  // Initialize Intercom for already authenticated users
  router.afterEach(async () => {
    const chatProvider = app.runWithContext(() => inject(SUPPORT_CHAT_PROVIDER_SYMBOL));
    if (chatProvider && !chatProvider.isInitialized) {
      const currentUser = await sdk.currentUser();
      if (currentUser?.uid) {
        const name = currentUser.name?.firstName && currentUser.name?.lastName
          ? `${currentUser.name.firstName} ${currentUser.name.lastName}`.trim()
          : currentUser.displayName || currentUser.email;

        await chatProvider.boot({
          user_id: currentUser.uid,
          email: currentUser.email,
          name,
          created_at: currentUser.createdAt ? Math.floor(new Date(currentUser.createdAt).getTime() / 1000) : undefined,
        });
      }
    }
  });

  // authenticated/app route
  if (!hasRouteWithPathOrName(router, '/app', 'app')) {
    router.addRoute({
      path: '/app',
      name: 'app',
      redirect: { name: 'home' },
    });
  }

  // landing route
  const commonProps = {
    onNavigate: (to: any) => router.push(to),
  };

  // Function to create signin props with dynamic redirect
  if (!hasRouteWithPathOrName(router, '/', 'landing')) {
    router.addRoute({
      path: '/',
      component: () => import('#/layouts/Blank.vue'),
      children: [
        {
          path: '',
          name: 'landing',
          component: () => import('@lfh/ui/blocks/status').then(m => m.SplashScreen),
          props: {
            ...commonProps,
            logoUrl: useAsset('#/assets/images/logo.svg'),
            checkFn: () => true,
            checkInterval: 500,
            redirect: { name: 'home' },
          },
        },
      ],
    });
  }

  // auth pages - redirect to new React-based auth views
  if (!hasRouteWithPathOrName(router, '/signin', 'signin')) {
    router.addRoute({
      path: '/signin',
      name: 'signin',
      redirect: to => {
        // Preserve query parameters during redirect
        return {
          path: '/auth/sign-in',
          query: to.query
        };
      },
    });
  }
  if (!hasRouteWithPathOrName(router, '/signup', 'signup')) {
    router.addRoute({
      path: '/signup',
      name: 'signup',
      redirect: to => {
        // Preserve query parameters during redirect
        return {
          path: '/auth/sign-up',
          query: to.query
        };
      },
    });
  }
  if (!hasRouteWithPathOrName(router, '/signout', 'signout')) {
    router.addRoute({
      path: '/signout',
      name: 'signout',
      redirect: to => {
        // Preserve query parameters during redirect
        return {
          path: '/auth/sign-out',
          query: to.query
        };
      },
    });
  }

  // onboarding pages - now handled by router/00.onboarding.ts with multi-step flow
  // Legacy route redirect is handled in the onboarding router module

  // error handling pages
  if (!hasRouteWithPathOrName(router, '/forbidden', 'forbidden')) {
    router.addRoute({
      path: '/forbidden',
      component: () => import('#/layouts/Blank.vue'),
      children: [
        {
          path: '',
          name: 'forbidden',
          component: () => import('@lfh/ui/blocks/errors').then(m => m.Forbidden),
          props: r => ({
            ...commonProps,
            from: r.query.from,
            signout: { name: 'signout' },
            reason: r.query.reason,
          }),
        },
      ],
    });
  }
  if (!hasRouteWithPathOrName(router, '/general-error', 'general-error')) {
    router.addRoute({
      path: '/general-error',
      component: () => import('#/layouts/Blank.vue'),
      children: [
        {
          path: '',
          name: 'general-error',
          component: () => import('@lfh/ui/blocks/errors').then(m => m.GeneralError),
          props: r => ({
            ...commonProps,
            from: r.query.from,
            home: { name: 'app' },
            reason: r.query.reason,
          }),
        },
      ],
    });
  }
  if (!hasRouteWithPathOrName(router, 'not-found')) {
    router.addRoute({
      path: '/:catchAll(.*)*',
      component: () => import('#/layouts/Blank.vue'),
      children: [
        {
          path: '',
          name: 'not-found',
          component: () => import('@lfh/ui/blocks/errors').then(m => m.NotFound),
          props: r => ({
            ...commonProps,
            from: r.query.from,
            home: { name: 'app' },
          }),
        },
      ],
    });
  }
});
