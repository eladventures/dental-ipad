export default [
  {
    path: '/booking/bookings',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Bookings',
      description: 'View and manage bookings',
      nav: {
        breadcrumbs: ['Modules', 'Booking'],
      },
    },
    children: [
      {
        path: '',
        name: 'booking-bookings',
        component: () => import('#/pages/booking/Bookings.vue'),
        props: r => ({
          action: r.query.action,
          patient: r.query.patient,
        }),
      },
    ],
  },
  {
    path: '/booking/transactions',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Transactions',
      description: 'View and manage your paid booking transactions',
      nav: {
        breadcrumbs: ['Modules', 'Booking'],
      },
    },
    children: [
      {
        path: '',
        name: 'booking-transactions',
        component: () => import('#/pages/booking/Transactions.vue'),
      },
    ],
  },
];
