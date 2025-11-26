export default [
  {
    path: '/settings/email/providers',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Email Providers',
      navSettings: {
        breadcrumbs: ['Email', 'Providers'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-email-providers',
        component: () => import('#/pages/email/Providers.vue'),
      },
    ],
  },
];
