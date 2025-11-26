export default [
  {
    path: '/emr/bookings',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Bookings',
      description: 'View and manage bookings',
    },
    children: [
      {
        path: '',
        name: 'emr-bookings',
        component: () => import('#/pages/booking/Bookings.vue'),
        props: r => ({
          action: r.query.action,
          patient: r.query.patient,
          tag: 'emr',
        }),
      },
    ],
  },
  {
    path: '/emr/queues',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Queues',
      description: 'Keep track of your patients—manage them across various medical queues',
    },
    children: [
      {
        path: '',
        name: 'emr-queues',
        component: () => import('#/pages/emr/Queues.vue'),
      },
    ],
  },
  {
    path: '/emr/queues/displays',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Displays',
    },
    children: [
      {
        path: '',
        name: 'emr-queues-displays',
        component: () => import('#/pages/emr/Displays.vue'),
      },
    ],
  },
  {
    path: '/emr/patients',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Patients',
      description: 'Review existing records, update details, or add new patients to the list',
    },
    children: [
      {
        path: '',
        name: 'emr-patients',
        component: () => import('#/pages/emr/Patients.vue'),
      },
      {
        path: ':id/encounters',
        name: 'emr-patient-encounters',
        component: () => import('#/pages/emr/PatientEncounters.vue'),
        props: r => ({
          patientId: r.params.id,
        }),
      },
    ],
  },
  {
    path: '/emr/encounters',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Encounters',
      description: "View and manage a list of this patient's encounters and related details",
    },
    children: [
      {
        path: '',
        name: 'emr-encounters',
        component: () => import('#/pages/emr/Encounters.vue'),
      },
    ],
  },
  {
    path: '/emr/active-encounters',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Active Encounters',
      description: 'View and manage a list of active encounters in the facility',
    },
    children: [
      {
        path: '',
        name: 'emr-active-encounters',
        component: () => import('#/pages/emr/ActiveEncounters.vue'),
      },
    ],
  },
  {
    path: '/emr/encounters/create-wizard',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
    },
    children: [
      {
        path: ':id',
        component: () => import('#/pages/emr/EncounterCreateWizard.vue'),
        props: r => ({
          encounterId: r.params.id,
        }),
        children: [
          {
            path: '',
            name: 'emr-encounter-create-wizard',
            redirect: { name: 'emr-encounter-create-wizard-billing' },
          },
          {
            path: 'billing',
            name: 'emr-encounter-create-wizard-billing',
            props: r => ({
              transactionId: r.params.id,
            }),
            component: () => import('#/pages/billing/TransactionWorkspace.vue'),
          },
          {
            path: 'records',
            component: () => import('#/pages/emr/EncounterRecords.vue'),
            props: { routeNamePrefix: 'emr-encounter-create-wizard-records' },
            children: [
              {
                path: '',
                name: 'emr-encounter-create-wizard-records',
                redirect: { name: 'emr-encounter-create-wizard-records-classic' },
              },
              {
                path: 'classic',
                name: 'emr-encounter-create-wizard-records-classic',
                component: () => import('#/pages/emr/EncounterRecordsClassic.vue'),
              },
              {
                path: 'soap',
                name: 'emr-encounter-create-wizard-records-soap',
                component: () => import('#/pages/emr/EncounterRecordsSOAP.vue'),
              },
              {
                path: 'dental',
                name: 'emr-encounter-create-wizard-records-dental',
                component: () => import('#/pages/emr/EncounterRecordsDental.vue'),
              },
              {
                path: 'pedia',
                name: 'emr-encounter-create-wizard-records-pedia',
                component: () => import('#/pages/emr/EncounterRecordsPedia.vue'),
              },
              {
                path: 'attachments',
                name: 'emr-encounter-create-wizard-records-attachments',
                component: () => import('#/pages/emr/EncounterRecordsAttachments.vue'),
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/emr/encounters/workspace',
    component: () => import('#/layouts/EncounterWorkspace.vue'),
    props: r => ({
      disableCreate: r.query.disable?.includes('create'),
      nextStep: r.query.nextStep || r.query?.['next-step'],
      encounterId: r.query.encounter,
      patientId: r.params.patientId || r.query.patient,
      queueId: r.query.queue,
      enableEndEncounter: r.query.enable?.includes('end-encounter'),
      enableQueueing: r.query.enable?.includes('queueing') || !!r.query?.queue,
      goBackRoute: (() => {
        const route = r.query.goBackRoute || r.query?.['go-back-route'];
        if (!route) return undefined;
        
        // Try to parse as JSON if it's a string
        if (typeof route === 'string') {
          try {
            return JSON.parse(route);
          } catch {
            // If parsing fails, return as-is (might be a simple path string)
            return route;
          }
        }
        return route;
      })(),
    }),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
    },
    children: [
      {
        path: '',
        name: 'emr-encounter-workspace',
        redirect: { name: 'emr-encounter-workspace-records' },
      },
      {
        path: 'records',
        component: () => import('#/pages/emr/EncounterRecords.vue'),
        children: [
          {
            path: '',
            name: 'emr-encounter-workspace-records',
            redirect: { name: 'emr-encounter-workspace-records-classic' },
          },
          {
            path: 'classic',
            name: 'emr-encounter-workspace-records-classic',
            component: () => import('#/pages/emr/EncounterRecordsClassic.vue'),
          },
          {
            path: 'soap',
            name: 'emr-encounter-workspace-records-soap',
            component: () => import('#/pages/emr/EncounterRecordsSOAP.vue'),
          },
          {
            path: 'dental',
            name: 'emr-encounter-workspace-records-dental',
            component: () => import('#/pages/emr/EncounterRecordsDental.vue'),
          },
          {
            path: 'pedia',
            name: 'emr-encounter-workspace-records-pedia',
            component: () => import('#/pages/emr/EncounterRecordsPedia.vue'),
          },
          {
            path: 'attachments',
            name: 'emr-encounter-workspace-records-attachments',
            component: () => import('#/pages/emr/EncounterRecordsAttachments.vue'),
          },
        ],
      },
    ],
  },
  {
    path: '/emr/active-encounters/wrapup',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Wrap-Up List',
      description: 'Stay on top of patient care—view and wrap up active cases in the clinic',
    },
    children: [
      {
        path: '',
        name: 'emr-active-encounters-wrapup',
        component: () => import('#/pages/emr/WrapupEncounters.vue'),
      },
    ],
  },
  // Treatment Plans route
  {
    path: '/treatment-plans',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Treatment Plans',
    },
    children: [
      {
        path: '',
        name: 'treatment-plans',
        component: () => import('#/pages/emr/TreatmentPlans.vue'),
      },
    ],
  },
];
