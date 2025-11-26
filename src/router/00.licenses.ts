export default [
  {
    path: '/onboarding/licenses',
    component: () => import('#/layouts/Blank.vue'),
    meta: {
      requiresAuth: true,
      title: 'Licenses',
    },
    children: [
      {
        path: '',
        name: 'onboarding-licenses',
        component: () => import('#/pages/licenses/Licenses.vue'),
        props: r => ({
          status: r.query.status,
        }),
      },
    ],
  },
];
