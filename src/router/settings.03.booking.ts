export default [
  {
    path: '/settings/booking/setup',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Setup',
      navSettings: {
        breadcrumbs: ['Booking'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-booking-setup',
        component: () => import('#/pages/booking/Setup.vue'),
      },
    ],
  },
  {
    path: '/settings/booking/event-types',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Event Types',
      navSettings: {
        breadcrumbs: ['Booking'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-booking-event-types',
        component: () => import('#/pages/booking/EventTypes.vue'),
      },
    ],
  },
  {
    path: '/settings/booking/schedules',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Schedules',
      navSettings: {
        breadcrumbs: ['Booking'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-booking-schedules',
        component: () => import('#/pages/booking/Schedules.vue'),
      },
    ],
  },
];
