import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/schedules',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      title: 'Schedules',
    },
    children: [
      {
        path: '',
        name: 'schedules',
        component: () => import('#/pages/booking/Schedules.vue'),
        meta: {
          title: 'Schedules',
          requiresAuth: true,
        },
      },
    ],
  },
] as RouteRecordRaw[];
