import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/queue',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      title: 'Queue',
    },
    children: [
      {
        path: '',
        name: 'queue',
        component: () => import('#/pages/queue/QueueListPage.vue'),
        meta: { requiresAuth: true }
      }
    ]
  },
  {
    path: '/queue/board',
    name: 'queue-board',
    component: () => import('#/pages/queue/QueueBoardPage.vue'),
    meta: { requiresAuth: true }
  }
] as RouteRecordRaw[];
