import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/messages',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      title: 'Messages',
    },
    children: [
      {
        path: '',
        name: 'messages',
        component: () => import('#/pages/home/Inbox.vue'),
        meta: {
          title: 'Messages',
          requiresAuth: true,
        },
      },
    ],
  },
] as RouteRecordRaw[];
