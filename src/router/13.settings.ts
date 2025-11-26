import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/settings',
    component: () => import('#/layouts/AppLayout.vue'),
    children: [
      {
        path: '',
        name: 'settings',
        component: () => import('#/pages/settings/SettingsPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'audit-logs',
        name: 'settings-audit-logs',
        component: () => import('#/pages/settings/AuditLogsPage.vue'),
        meta: { requiresAuth: true }
      }
    ]
  }
] as RouteRecordRaw[];
