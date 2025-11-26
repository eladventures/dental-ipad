import type { RouteRecordRaw } from 'vue-router'

export default [
  {
    path: '/login',
    name: 'login',
    component: () => import('#/pages/auth/LoginPage.vue'),
    meta: {
      title: 'Login',
      requiresAuth: false,
    },
  },
  {
    path: '/forgot-password',
    name: 'forgot-password',
    component: () => import('#/pages/auth/ForgotPasswordPage.vue'),
    meta: {
      title: 'Forgot Password',
      requiresAuth: false,
    },
  },
  {
    path: '/auth/:view',
    name: 'auth',
    component: () => import('#/pages/auth/[view].vue'),
    props: r => ({
      view: r.params.view,
      redirectTo: r.query.redirectTo,
    }),
    meta: {
      title: 'Authentication',
      requiresAuth: false,
    },
  },
] as RouteRecordRaw[]
