export default [
  {
    path: '/settings/services',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Services',
      navSettings: {
        breadcrumbs: ['Billing', 'Services'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-services',
        component: () => import('#/pages/services/Services.vue'),
      },
    ],
  },
  {
    path: '/settings/service/:id?',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
    },
    children: [
      {
        path: '',
        name: 'settings-service-detail',
        props: r => ({
          id: r.params.id,
        }),
        component: () => import('#/pages/services/ServiceDetail.vue'),
      },
    ],
  },
  {
    path: '/settings/service-providers',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Service Providers',
      navSettings: {
        breadcrumbs: ['Billing', 'Services'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-service-providers',
        component: () => import('#/pages/services/Providers.vue'),
      },
    ],
  },
];
