export default [
  {
    path: '/settings/facility/status',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Clinic Status',
      navSettings: {
        breadcrumbs: ['Clinic', 'General'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-facility-status',
        component: () => import('#/pages/facility/FacilityStatusSetup.vue'),
      },
    ],
  },
  {
    path: '/settings/facility/details',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Details',
      navSettings: {
        breadcrumbs: ['Clinic', 'General'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-facility-details',
        component: () => import('#/pages/facility/FacilityDetailsSetup.vue'),
      },
    ],
  },
  {
    path: '/settings/facility/branches',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Branches',
      navSettings: {
        breadcrumbs: ['Clinic', 'General'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-facility-branches',
        component: () => import('#/pages/facility/Branches.vue'),
      },
    ],
  },
  {
    path: '/settings/facility/logs',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'History',
      navSettings: {
        breadcrumbs: ['Clinic', 'General'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-facility-logs',
        component: () => import('#/pages/facility/AuditLogs.vue'),
      },
    ],
  },
  {
    path: '/settings/facility/formatting/localization',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Terminologies',
      navSettings: {
        breadcrumbs: ['Clinic', 'General', 'Formatting'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-facility-formatting-localization',
        component: () => import('#/pages/facility/Localization.vue'),
      },
    ],
  },
  {
    path: '/settings/facility/formatting/print-headers',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Print Headers',
      navSettings: {
        breadcrumbs: ['Clinic', 'General', 'Formatting'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-facility-formatting-print-headers',
        component: () => import('#/pages/facility/PrintHeaders.vue'),
      },
    ],
  },
  {
    path: '/settings/facility/members',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Members',
      navSettings: {
        breadcrumbs: ['Clinic'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-facility-members',
        component: () => import('#/pages/facility/Members.vue'),
      },
    ],
  },
];
