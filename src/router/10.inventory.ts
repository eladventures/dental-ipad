export default [
  {
    path: '/inventory/products',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Products',
      nav: {
        breadcrumbs: ['Modules', 'Inventory'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-products',
        component: () => import('#/pages/inventory/Products.vue'),
      },
    ],
  },
  {
    path: '/inventory/product/:id?',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
    },
    children: [
      {
        path: '',
        name: 'inventory-product-detail',
        props: r => ({
          id: r.params.id,
        }),
        component: () => import('#/pages/inventory/ProductDetail.vue'),
      },
    ],
  },
  {
    path: '/inventory/stock-tracking',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Stock Tracking',
      description: 'Track the remaining stock level status of each product variant',
      nav: {
        breadcrumbs: ['Modules', 'Inventory'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-reports-stock-tracking',
        component: () => import('#/pages/inventory/StockTracking.vue'),
        props: r => ({
          variantId: r.query.variant,
        }),
      },
    ],
  },
  {
    path: '/inventory/purchase-orders',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Purchase Orders',
      description: 'Manage Purchase Orders',
      nav: {
        breadcrumbs: ['Modules', 'Inventory'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-purchase-orders',
        component: () => import('#/pages/inventory/PurchaseOrders.vue'),
      },
    ],
  },
  {
    path: '/inventory/stock-requests',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'My Requests',
      description: 'Manage outgoing stock requests',
      nav: {
        breadcrumbs: ['Modules', 'Inventory', 'Stock Transfer'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-stock-requests',
        component: () => import('#/pages/inventory/StockRequests.vue'),
      },
    ],
  },
  {
    path: '/inventory/stock-transfers',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Requests to Fulfill',
      description: 'Manage incoming stock requests',
      nav: {
        breadcrumbs: ['Modules', 'Inventory', 'Stock Transfer'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-stock-transfers',
        component: () => import('#/pages/inventory/StockTransfers.vue'),
      },
    ],
  },
  {
    path: '/inventory/adjustments',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Stock Adjustments',
      description: 'Manage stock adjustments',
      nav: {
        breadcrumbs: ['Modules', 'Inventory'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-adjustments',
        component: () => import('#/pages/inventory/Adjustments.vue'),
      },
    ],
  },
  {
    path: '/inventory/dispenses',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Stock Dispenses',
      description: 'Manage stock dispense orders',
      nav: {
        breadcrumbs: ['Modules', 'Inventory'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-dispenses',
        component: () => import('#/pages/inventory/Dispenses.vue'),
      },
    ],
  },
  {
    path: '/inventory/reports/daily',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Daily',
      description: 'View and Download Daily Inventory Reports',
      nav: {
        breadcrumbs: ['Modules', 'Inventory', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-reports-daily',
        component: () => import('#/pages/inventory/DailyReport.vue'),
      },
    ],
  },
  {
    path: '/inventory/reports/weekly',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Weekly',
      description: 'View and Download Weekly Inventory Reports',
      nav: {
        breadcrumbs: ['Modules', 'Inventory', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-reports-weekly',
        component: () => import('#/pages/inventory/WeeklyReport.vue'),
      },
    ],
  },
  {
    path: '/inventory/reports/monthly',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Monthly',
      description: 'View and Download Monthly Inventory Reports',
      nav: {
        breadcrumbs: ['Modules', 'Inventory', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-reports-monthly',
        component: () => import('#/pages/inventory/MonthlyReport.vue'),
      },
    ],
  },
  // Total Sales route removed - no longer needed in Inventory Reports
  // {
  //   path: '/inventory/reports/total-sales',
  //   component: () => import('#/layouts/Dashboard.vue'),
  //   meta: {
  //     requiresAuth: true,
  //     requiresActiveOrganization: true,
  //     title: 'Total Sales',
  //     nav: {
  //       breadcrumbs: ['Modules', 'Inventory', 'Reports'],
  //     },
  //   },
  //   children: [
  //     {
  //       path: '',
  //       name: 'inventory-reports-total-sales',
  //       component: () => import('#/pages/inventory/TotalSales.vue'),
  //     },
  //   ],
  // },
];
