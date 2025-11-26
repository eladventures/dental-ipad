import type { RouteRecordRaw } from 'vue-router';

export default [
  {
    path: '/inventory',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      title: 'Inventory',
    },
    children: [
      {
        path: 'products',
        name: 'inventory-products',
        component: () => import('#/pages/inventory/ProductsPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'products/:id',
        name: 'inventory-product-detail',
        component: () => import('#/pages/inventory/ProductDetailPage.vue'),
        meta: { requiresAuth: true }
      }
    ]
  }
] as RouteRecordRaw[];
