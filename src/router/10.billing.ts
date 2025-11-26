import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/billing',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      title: 'Billing',
    },
    children: [
      {
        path: 'invoice/create',
        name: 'billing-invoice-create',
        component: () => import('#/pages/billing/CreateInvoicePage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'invoice/:id',
        name: 'billing-invoice-detail',
        component: () => import('#/pages/billing/InvoiceDetailPage.vue'),
        meta: { requiresAuth: true }
      }
    ]
  }
] as RouteRecordRaw[];
