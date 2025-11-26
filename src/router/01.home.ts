export default [
  // Doctor Landing Page - Full screen shortcuts (no sidebar)
  {
    path: '/',
    name: 'doctor-landing',
    component: () => import('#/pages/DoctorLanding.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      requiresOnboardingComplete: true,
      title: 'Welcome',
      description: 'Welcome to DentaLemon - designed to elevate your dental practice operations',
    },
  },
  // Home Dashboard with sidebar (iPad Layout)
  {
    path: '/home',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      requiresOnboardingComplete: true,
      title: 'Home',
      nav: true,
    },
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('#/pages/home/HomeNew.vue'),
      },
    ],
  },
  {
    path: '/home/inbox',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      requiresOnboardingComplete: true,
      title: 'Notifications',
      nav: true,
    },
    children: [
      {
        path: '',
        name: 'home-inbox',
        component: () => import('#/pages/home/Inbox.vue'),
      },
    ],
  },
];
