import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/onboarding',
    component: () => import('#/layouts/Onboarding.vue'),
    meta: {
      title: 'Onboarding',
      requiresAuth: true,
    },
    children: [
      {
        path: 'setup',
        name: 'onboarding-setup',
        component: () => import('#/components/onboarding/OnboardingStepper.vue'),
        meta: {
          title: 'Setup Your Account',
        },
      },
      // Legacy route redirect for backwards compatibility
      {
        path: 'create-org',
        name: 'onboarding-create-org',
        redirect: { name: 'onboarding-setup' },
      },
      // Default redirect to setup
      {
        path: '',
        redirect: { name: 'onboarding-setup' },
      },
    ],
  },
] as RouteRecordRaw[];
