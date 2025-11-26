export default [
  {
    path: '/settings/accounts/profile',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Personal Information',
      navSettings: {
        breadcrumbs: ['Account', 'Profile'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-accounts-profile',
        component: () => import('#/pages/myaccounts/ProfileSetup.vue'),
      },
    ],
  },
  {
    path: '/settings/accounts/profile/professions',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Professions',
      navSettings: {
        breadcrumbs: ['Account', 'Profile'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-accounts-profile-professions',
        component: () => import('#/pages/myaccounts/ProfessionsSetup.vue'),
      },
    ],
  },
  {
    path: '/settings/accounts/security',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Login and Security',
      navSettings: {
        breadcrumbs: ['Account'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-accounts-security',
        component: () => import('#/pages/myaccounts/SecuritySetup.vue'),
      },
    ],
  },
];
