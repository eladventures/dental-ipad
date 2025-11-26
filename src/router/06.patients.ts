import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/patients',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      title: 'Patients',
    },
    children: [
      {
        path: '',
        name: 'patients',
        component: () => import('#/pages/patients/PatientsPageNew.vue'),
        meta: {
          title: 'Patients',
          requiresAuth: true,
        },
      },
      {
        path: 'new',
        name: 'patient-create',
        component: () => import('#/pages/patients/CreatePatientPage.vue'),
        meta: {
          title: 'New Patient',
          requiresAuth: true,
        },
      },
      {
        path: ':id',
        name: 'patient-detail',
        component: () => import('#/pages/patients/PatientDetailPage.vue'),
        meta: {
          title: 'Patient Details',
          requiresAuth: true,
        },
        children: [
          {
            path: 'encounters',
            name: 'patient-encounters',
            component: () => import('#/pages/patients/PatientEncountersTab.vue'),
            meta: {
              title: 'Encounters',
              requiresAuth: true,
            },
          },
        ],
      },
      {
        path: ':id/edit',
        name: 'patient-edit',
        component: () => import('#/pages/patients/EditPatientPage.vue'),
        meta: {
          title: 'Edit Patient',
          requiresAuth: true,
        },
      },
    ],
  },
] as RouteRecordRaw[];
