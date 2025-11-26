import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/analytics',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      title: 'Analytics',
    },
    children: [
      {
        path: 'dashboard',
        name: 'analytics-dashboard',
        component: () => import('#/pages/analytics/AnalyticsDashboardPage.vue'),
        meta: { requiresAuth: true }
      }
    ]
  }
] as RouteRecordRaw[];
