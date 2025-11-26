export default [
  {
    path: '/registration/queues',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Queues',
      description: 'Organize and manage patient queues for seamless clinic operations',
      nav: {
        breadcrumbs: ['Modules', 'Registration'],
      },
    },
    children: [
      {
        path: '',
        name: 'registration-queues',
        component: () => import('#/pages/registration/Queues.vue'),
      },
      {
        path: ':id/workspace',
        name: 'registration-queue-workspace',
        component: () => import('#/pages/registration/QueueWorkspace.vue'),
         
        props: (r: any) => ({
          queueId: r.params.id,
          counterId: r.query.counterId,
        }),
      },
    ],
  },
  {
    path: '/registration/active-journeys',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Active Journeys',
      description: 'View and track the progress of active patient journeys in the clinic',
      nav: {
        breadcrumbs: ['Modules', 'Registration'],
      },
    },
    children: [
      {
        path: '',
        name: 'registration-active-journeys',
        component: () => import('#/pages/registration/ActiveJourneys.vue'),
      },
      {
        path: 'journeys/:id',
        name: 'registration-active-journeys-journey',
        component: () => import('#/pages/registration/ActiveJourneysJourney.vue'),
        props: (r: any) => ({
          queueItemId: r.params.id,
        }),
      },
    ],
  },
  {
    path: '/registration/patients',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Patient List',
      description: 'Review existing records, update details, or add new patients to the list',
      nav: {
        breadcrumbs: ['Modules', 'Registration'],
      },
    },
    children: [
      {
        path: '',
        name: 'registration-patients',
        component: () => import('#/pages/registration/Patients.vue'),
      },
    ],
  },
  {
    path: '/registration/displays',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Displays',
      description: 'Optimize your clinic’s flow—set up the Registration Kiosk and Queue Displays',
      nav: {
        breadcrumbs: ['Modules', 'Registration'],
      },
    },
    children: [
      {
        path: '',
        name: 'registration-displays',
        component: () => import('#/pages/registration/Displays.vue'),
      },
    ],
  },
  {
    path: '/registration/reports/daily',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Daily',
      description: 'Keep everything in check—view and manage your daily encounters',
      nav: {
        breadcrumbs: ['Modules', 'Registration', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'registration-reports-daily',
        component: () => import('#/pages/registration/DailyReport.vue'),
      },
    ],
  },
  {
    path: '/registration/reports/queue-cancellations',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Cancellation',
      description: 'Keep track of changes—view postponed or cancelled items in the queue',
      nav: {
        breadcrumbs: ['Modules', 'Registration', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'registration-reports-queue-cancellations',
        component: () => import('#/pages/registration/QueueCancellations.vue'),
      },
    ],
  },
  {
    path: '/registration/reports/time-study',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Time Study',
      description: 'Review and manage time study reports to improve clinic productivity',
      nav: {
        breadcrumbs: ['Modules', 'Registration', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'registration-reports-time-study',
        component: () => import('#/pages/registration/TimeStudy.vue'),
      },
    ],
  },
];
