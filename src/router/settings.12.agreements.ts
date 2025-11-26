export default [
  {
    path: '/settings/agreements/terms',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Terms of Service',
      description:
        'These terms of service outline the rules and regulations for the use of our services.',
      navSettings: {
        breadcrumbs: ['Agreements'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-agreements-terms',
        component: () => import('#/pages/agreements/Terms.vue'),
      },
    ],
  },
  {
    path: '/settings/agreements/privacy',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Privacy Policy',
      description:
        'This privacy policy outlines the rules and regulations for the use of our services.',
      navSettings: {
        breadcrumbs: ['Agreements'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-agreements-privacy',
        component: () => import('#/pages/agreements/Privacy.vue'),
      },
    ],
  },
  {
    path: '/settings/agreements/business-associate',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Business Associate Agreement',
      description:
        'This agreement outlines the terms and conditions for our business associate relationship.',
      navSettings: {
        breadcrumbs: ['Agreements'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-agreements-business-associate',
        component: () => import('#/pages/agreements/BusinessAssociate.vue'),
      },
    ],
  },
];
