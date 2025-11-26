import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/encounters',
    component: () => import('#/layouts/AppLayout.vue'),
    children: [
      {
        path: 'new',
        name: 'encounter-create',
        component: () => import('#/pages/encounters/CreateEncounterPage.vue'),
        meta: { requiresAuth: true }
      }
    ]
  }
] as RouteRecordRaw[];
