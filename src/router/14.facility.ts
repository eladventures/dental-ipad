export default [
  {
    path: '/facility/dashboard',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Dashboard',
      // Temporarily commented out to hide from navigation
      // nav: {
      //   breadcrumbs: ['Admin'],
      // },
    },
    children: [
      {
        path: '',
        name: 'facility-dashboard',
        component: () => import('#/pages/facility/Dashboard.vue'),
      },
    ],
  },
];
