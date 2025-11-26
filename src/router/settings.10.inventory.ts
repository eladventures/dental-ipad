export default [
  {
    path: '/settings/inventory/configuration',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Configuration',
      navSettings: {
        breadcrumbs: ['Inventory'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-inventory-configuration',
        component: () => import('#/pages/inventory/Configuration.vue'),
      },
    ],
  },
  {
    path: '/settings/inventory/suppliers',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Suppliers',
      navSettings: {
        breadcrumbs: ['Inventory'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-inventory-suppliers',
        component: () => import('#/pages/inventory/Suppliers.vue'),
      },
    ],
  },
  {
    path: '/settings/inventory/adjustment-reasons',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Adjustment Reasons',
      navSettings: {
        breadcrumbs: ['Inventory'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-inventory-adjustment-reasons',
        component: () => import('#/pages/inventory/AdjustmentReasons.vue'),
      },
    ],
  },
  {
    path: '/settings/inventory/stock-rooms',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Stock Rooms',
      navSettings: {
        breadcrumbs: ['Inventory'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-inventory-stock-rooms',
        component: () => import('#/pages/inventory/StockRooms.vue'),
      },
    ],
  },
  {
    path: '/settings/inventory/product-types',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Product Types',
      navSettings: {
        breadcrumbs: ['Inventory'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-inventory-product-types',
        component: () => import('#/pages/inventory/ProductTypes.vue'),
      },
    ],
  },
];
