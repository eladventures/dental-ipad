export default [
  {
    path: '/syncbase',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Syncbase',
      // Temporarily commented out to hide from navigation
      // nav: {
      //   breadcrumbs: ['Admin'],
      // },
    },
    children: [
      {
        path: '',
        name: 'syncbase',
        component: () => import('#/pages/syncbase/Syncbase.vue'),
      },
    ],
  },
];