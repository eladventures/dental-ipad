export default [
  {
    path: '/queueing/:queueId/kiosk',
    component: () => import('#/layouts/QueueingKiosk.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
    },
    props: r => ({
      queueId: r.params.queueId,
    }),
    children: [
      {
        path: '',
        name: 'queueing-kiosk',
        redirect: { name: 'queueing-kiosk-welcome' },
      },
      {
        path: 'welcome',
        name: 'queueing-kiosk-welcome',
        component: () => import('#/pages/queueing/KioskWelcome.vue'),
      },
      {
        path: 'services',
        name: 'queueing-kiosk-services',
        component: () => import('#/pages/queueing/KioskServices.vue'),
      },
      {
        path: 'consent-form',
        name: 'queueing-kiosk-consent-form',
        component: () => import('#/pages/queueing/KioskConsentForm.vue'),
      },
      {
        path: 'privacy-policy',
        name: 'queueing-kiosk-privacy-policy',
        component: () => import('#/pages/queueing/KioskPrivacyPolicy.vue'),
      },
      {
        path: 'form',
        name: 'queueing-kiosk-form',
        component: () => import('#/pages/queueing/KioskForm.vue'),
        props: r => ({
          patientType: r.query.patientType,
        }),
      },
      {
        path: 'confirmation',
        name: 'queueing-kiosk-confirmation',
        props: r => ({
          queueItemId: r.query.queueItemId,
        }),
        component: () => import('#/pages/queueing/KioskConfirmation.vue'),
      },
    ],
  },
  {
    path: '/queueing/board',
    component: () => import('#/layouts/QueueBoard.vue'),
    name: 'queueing-board',
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
    },
    props: r => ({
      queueIds: r.query.queues?.split(','),
      layout: r.query.layout,
    }),
  },
];
