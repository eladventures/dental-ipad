export default [
  {
    path: '/settings/emr/configuration',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Configuration',
      navSettings: {
        breadcrumbs: ['Electronic Medical Records'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-emr-configuration',
        component: () => import('#/pages/emr/Configuration.vue'),
      },
    ],
  },
  {
    path: '/settings/emr/views/classic',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Classic View',
      navSettings: {
        breadcrumbs: ['Electronic Medical Records', 'Views'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-emr-views-classic',
        component: () => import('#/pages/emr/ViewsSetupClassic.vue'),
      },
    ],
  },
  {
    path: '/settings/emr/views/soap',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Soap View',
      navSettings: {
        breadcrumbs: ['Electronic Medical Records', 'Views'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-emr-views-soap',
        component: () => import('#/pages/emr/ViewsSetupSoap.vue'),
      },
    ],
  },
  {
    path: '/settings/emr/form-templates',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Form Templates',
      navSettings: {
        breadcrumbs: ['Electronic Medical Records', 'Forms'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-emr-form-templates',
        component: () => import('#/pages/emr/FormTemplates.vue'),
      },
    ],
  },
  {
    path: '/settings/emr/forms-configuration',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Configuration',
      navSettings: {
        breadcrumbs: ['Electronic Medical Records', 'Forms'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-emr-forms-configuration',
        component: () => import('#/pages/emr/FormsConfiguration.vue'),
      },
    ],
  },
  {
    path: '/settings/emr/medicines',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Medicines',
      navSettings: {
        breadcrumbs: ['Electronic Medical Records', 'Medicines'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-emr-medicines',
        component: () => import('#/pages/emr/Medicines.vue'),
      },
    ],
  },
  {
    path: '/settings/emr/medicines/favorites',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Favorites',
      navSettings: {
        breadcrumbs: ['Electronic Medical Records', 'Medicines'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-emr-medicines-favorites',
        component: () => import('#/pages/emr/FavoriteMedicines.vue'),
      },
    ],
  },
  {
    path: '/settings/emr/prescription-configuration',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Prescription Configuration',
      navSettings: {
        breadcrumbs: ['Electronic Medical Records', 'Medicines'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-emr-prescription-configuration',
        component: () => import('#/pages/emr/PrescriptionConfiguration.vue'),
      },
    ],
  },
  {
    path: '/settings/emr/dental-statuses',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Dental Statuses',
      navSettings: {
        breadcrumbs: ['Electronic Medical Records'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-emr-dental-statuses',
        component: () => import('#/pages/emr/DentalStatusesSetup.vue'),
      },
    ],
  },
  {
    path: '/settings/emr/archived-patients',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Archived Patients',
      navSettings: {
        breadcrumbs: ['Electronic Medical Records', 'Patients'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-emr-archived-patients',
        component: () => import('#/pages/emr/ArchivedPatients.vue'),
      },
    ],
  },
  {
    path: '/settings/emr/patient-configuration',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Configuration',
      navSettings: {
        breadcrumbs: ['Electronic Medical Records', 'Patients'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-emr-patient-configuration',
        component: () => import('#/pages/emr/PatientsConfiguration.vue'),
      },
    ],
  },
];
