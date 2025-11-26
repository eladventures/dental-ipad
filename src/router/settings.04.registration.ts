export default [
  {
    path: '/settings/registration/queues',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Queues',
      navSettings: {
        breadcrumbs: ['Registration', 'Queues'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-registration-queues',
        component: () => import('#/pages/registration/QueuesSetup.vue'),
      },
    ],
  },
  {
    path: '/settings/registration/queue-boards',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Queue Board',
      navSettings: {
        breadcrumbs: ['Registration', 'Queues'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-registration-queue-boards',
        component: () => import('#/pages/registration/QueueBoardSetup.vue'),
      },
    ],
  },
  {
    path: '/settings/registration/queue-configuration',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Advanced Configuration',
      navSettings: {
        breadcrumbs: ['Registration', 'Queues'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-registration-queue-configuration',
        component: () => import('#/pages/registration/QueueConfiguration.vue'),
      },
    ],
  },
  {
    path: '/settings/registration/patient-tags',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Patient Tags',
      navSettings: {
        breadcrumbs: ['Registration'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-registration-patient-tags',
        component: () => import('#/pages/registration/PatientTags.vue'),
      },
    ],
  },
  {
    path: '/settings/registration/patient-fields',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Patient Form Fields',
      navSettings: {
        breadcrumbs: ['Registration'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-registration-patient-fields',
        component: () => import('#/pages/registration/PatientFields.vue'),
      },
    ],
  },
  {
    path: '/settings/registration/kiosk/new-patient-fields',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'New Patient Fields',
      navSettings: {
        breadcrumbs: ['Registration', 'Patient Kiosk'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-registration-kiosk-new-patient-fields',
        component: () => import('#/pages/registration/NewPatientKioskFields.vue'),
      },
    ],
  },
  {
    path: '/settings/registration/kiosk/followup-patient-fields',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Followup Patient Fields',
      navSettings: {
        breadcrumbs: ['Registration', 'Patient Kiosk'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-registration-kiosk-followup-patient-fields',
        component: () => import('#/pages/registration/FollowupPatientKioskFields.vue'),
      },
    ],
  },
  {
    path: '/settings/registration/kiosk/marquee-banner',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Marquee Banner',
      navSettings: {
        breadcrumbs: ['Registration', 'Patient Kiosk'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-registration-kiosk-marquee-banner',
        component: () => import('#/pages/registration/MarqueeBannerSetup.vue'),
      },
    ],
  },
  {
    path: '/settings/registration/kiosk/privacy-notice',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Privacy Notice',
      navSettings: {
        breadcrumbs: ['Registration', 'Patient Kiosk'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-registration-kiosk-privacy-notice',
        component: () => import('#/pages/registration/PrivacyNoticeSetup.vue'),
      },
    ],
  },
  {
    path: '/settings/registration/kiosk/configuration',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Advanced Configuration',
      navSettings: {
        breadcrumbs: ['Registration', 'Patient Kiosk'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-registration-kiosk-configuration',
        component: () => import('#/pages/registration/KioskConfiguration.vue'),
      },
    ],
  },
];
