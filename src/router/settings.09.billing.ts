export default [
  {
    path: '/settings/billing/configuration',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Configuration',
      navSettings: {
        breadcrumbs: ['Billing'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-billing-configuration',
        component: () => import('#/pages/billing/Configuration.vue'),
      },
    ],
  },
  {
    path: '/settings/billing/payment-methods',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Payment Methods',
      navSettings: {
        breadcrumbs: ['Billing', 'Payments'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-billing-payment-methods',
        component: () => import('#/pages/billing/PaymentMethods.vue'),
      },
    ],
  },
  // {
  //   path: '/settings/billing/payment-providers',
  //   component: () => import('#/layouts/Settings.vue'),
  //   meta: {
  //     requiresAuth: true,
  //     requiresActiveOrganization: true,
  //     title: 'Payment Providers',
  //     navSettings: {
  //       breadcrumbs: [
  //         'Billing',
  //         'Payments',
  //       ],
  //     },
  //   },
  //   children: [
  //     {
  //       path: '',
  //       name: 'settings-billing-payment-providers',
  //       component: () => import('#/pages/billing/PaymentProviders.vue'),
  //     },
  //   ],
  // },
  {
    path: '/settings/billing/tax-types',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Tax Types',
      navSettings: {
        breadcrumbs: ['Billing', 'Taxes'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-billing-tax-types',
        component: () => import('#/pages/billing/TaxTypes.vue'),
      },
    ],
  },
  {
    path: '/settings/billing/withholding-taxes',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Withholding Taxes',
      navSettings: {
        breadcrumbs: ['Billing', 'Taxes'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-billing-withholding-taxes',
        component: () => import('#/pages/billing/WithholdingTaxesSetup.vue'),
      },
    ],
  },
  {
    path: '/settings/billing/discounts',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Discounts',
      navSettings: {
        breadcrumbs: ['Billing', 'Discounts'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-billing-discounts',
        component: () => import('#/pages/billing/Discounts.vue'),
      },
    ],
  },
  {
    path: '/settings/billing/promos',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Promos',
      navSettings: {
        breadcrumbs: ['Billing', 'Discounts'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-billing-promos',
        component: () => import('#/pages/billing/Promos.vue'),
      },
    ],
  },
  {
    path: '/settings/billing/gift-certs-credit',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'GC (Credit)',
      navSettings: {
        breadcrumbs: ['Billing', 'Discounts'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-billing-gift-certs-credit',
        component: () => import('#/pages/billing/CreditGiftCerts.vue'),
      },
    ],
  },
  {
    path: '/settings/billing/gift-certs-discount',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'GC (Discount)',
      navSettings: {
        breadcrumbs: ['Billing', 'Discounts'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-billing-gift-certs-discount',
        component: () => import('#/pages/billing/DiscountGiftCerts.vue'),
      },
    ],
  },
  {
    path: '/settings/billing/gift-certs',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
    },
    children: [
      {
        path: ':template',
        name: 'settings-billing-gift-certs',
        props: r => ({
          template: r.params.template,
        }),
        component: () => import('#/pages/billing/GiftCertCodes.vue'),
      },
    ],
  },
  {
    path: '/settings/billing/accreditations/bir',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'BIR accreditation',
      navSettings: {
        breadcrumbs: ['Billing', 'Accreditations'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-billing-accreditations-bir',
        component: () => import('#/pages/billing/BirAccreditationSetup.vue'),
      },
    ],
  },
  {
    path: '/settings/billing/accreditations/bir/machines',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'BIR terminals',
      navSettings: {
        breadcrumbs: ['Billing', 'Accreditations'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-billing-accreditations-bir-machines',
        component: () => import('#/pages/billing/BirMachines.vue'),
      },
    ],
  },
];
