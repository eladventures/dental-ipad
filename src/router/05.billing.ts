export default [
  {
    path: '/billing',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Billing',
      nav: {
        breadcrumbs: ['Billing'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-landing',
        component: () => import('#/pages/billing/BillingLanding.vue'),
      },
    ],
  },
  {
    path: '/billing/pos',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Point of Sale',
      nav: {
        breadcrumbs: ['Modules', 'Billing'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-pos',
        component: () => import('#/pages/billing/Pos.vue'),
      },
    ],
  },
  {
    path: '/billing/pos',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
    },
    children: [
      {
        path: 'transactions/:id',
        name: 'billing-pos-transaction-workspace',
        component: () => import('#/pages/billing/PosTransactionDetails.vue'),
        props: r => ({
          transactionId: r.params.id,
        }),
      },
    ],
  },
  {
    path: '/billing/active-transactions',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Active Transactions',
      description: 'View active patients in the clinic and their billing status',
      nav: {
        breadcrumbs: ['Modules', 'Billing'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-active-transactions',
        component: () => import('#/pages/billing/ActiveTransactions.vue'),
      },
    ],
  },
  {
    path: '/billing/transactions/:id',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
    },
    children: [
      {
        path: '',
        name: 'billing-transaction-workspace',
        props: r => ({
          transactionId: r.params.id,
        }),
        component: () => import('#/pages/billing/TransactionWorkspace.vue'),
      },
    ],
  },
  {
    path: '/billing/expenses',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Expense List',
      description: 'Create and manage expenses in your clinic',
      nav: {
        breadcrumbs: ['Modules', 'Billing'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-expenses',
        component: () => import('#/pages/billing/Expenses.vue'),
      },
    ],
  },
  {
    path: '/billing/quotations',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Quotations',
      description: 'Create and manage quotations in your clinic',
      nav: {
        breadcrumbs: ['Modules', 'Billing'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-quotations',
        component: () => import('#/pages/billing/Quotations.vue'),
      },
    ],
  },
  {
    path: '/billing/quotations',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
    },
    children: [
      {
        path: 'transactions/:id',
        name: 'billing-quotations-transaction-workspace',
        component: () => import('#/pages/billing/QuotationsTransactionDetails.vue'),
        props: r => ({
          transactionId: r.params.id,
        }),
      },
    ],
  },
  {
    path: '/billing/credits',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Credits',
      description: 'Create and manage credits in your clinic',
      nav: {
        breadcrumbs: ['Modules', 'Billing'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-credits',
        component: () => import('#/pages/billing/Credits.vue'),
      },
    ],
  },
  {
    path: '/billing/customers',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Customers',
      description: 'Manage customers in your clinic',
      nav: {
        breadcrumbs: ['Modules', 'Billing'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-customers',
        component: () => import('#/pages/billing/Customers.vue'),
      },
      {
        path: ':id/transactions',
        name: 'billing-customers-transactions',
        component: () => import('#/pages/billing/CustomerTransactions.vue'),
        props: r => ({
          identifierId: r.params.id,
        }),
      },
    ],
  },
  {
    path: '/billing/reports/total-sales',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Total Sales',
      description: 'View total sales for the day',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-total-sales',
        component: () => import('#/pages/billing/TotalSales.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/daily-census',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Daily Census',
      description: 'Daily Census displays a summary of all transactions for the day',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-daily-census',
        component: () => import('#/pages/billing/DailyCensus.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/commissions/doctor',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Doctor Billings',
      description: "View and manage Doctor's commissions",
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-commissions-doctor',
        component: () => import('#/pages/billing/DoctorCommissions.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/coverages/hmo',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'HMO Billings',
      description: 'View and Manage billing for HMO coverages',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-coverages-hmo',
        component: () => import('#/pages/billing/HmoCoverages.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/coverages/government',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Gov Billings',
      description: "View and manage billing for Government's coverages",
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-coverages-government',
        component: () => import('#/pages/billing/GovernmentCoverages.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/coverages/company',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Company Billings',
      description: 'View and manage billing for Company coverages',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-coverages-company',
        component: () => import('#/pages/billing/CompanyCoverages.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/adjustments',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Billing Adjustments',
      description: 'View and Manage Voided, Returned, and Revised transactions',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-adjustments',
        component: () => import('#/pages/billing/Adjustments.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/soas',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'AR Reports',
      description: 'View and Manage the total Revenue from various account transactions',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-soas',
        component: () => import('#/pages/billing/Soas.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/accounts',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Patient Accounts',
      description: 'View patient accounts and their billing status',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-accounts',
        component: () => import('#/pages/billing/Accounts.vue'),
      },
      {
        path: ':id/preview',
        name: 'billing-reports-accounts-details',
        component: () => import('#/pages/billing/AccountDetails.vue'),
        props: r => ({
          accountId: r.params.id,
        }),
      },
    ],
  },
  {
    path: '/billing/reports/gross-profit',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Gross Profit',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-gross-profit',
        component: () => import('#/pages/billing/GrossProfitReport.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/invoices-with-manual-or',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Manual OR',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-invoices-with-manual-or',
        component: () => import('#/pages/billing/InvoicesWithManualOr.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/transactions',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Transactions',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-transactions',
        component: () => import('#/pages/billing/Transactions.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/sales-summary-report',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'SSR',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-sales-summary-report',
        component: () => import('#/pages/billing/SalesSummaryReport.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/return-transactions',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Returned',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-return-transactions',
        component: () => import('#/pages/billing/ReturnTransactions.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/void-transactions',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Voided',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-void-transactions',
        component: () => import('#/pages/billing/VoidTransactions.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/discounts',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Discounts',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-discounts',
        component: () => import('#/pages/billing/DiscountsReport.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/agt',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'AGT',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-agt',
        component: () => import('#/pages/billing/Agts.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/taxable-sales',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Taxable Sales',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-taxable-sales',
        component: () => import('#/pages/billing/TaxableSales.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/nontaxable-sales',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Non-Taxable Sales',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-nontaxable-sales',
        component: () => import('#/pages/billing/NonTaxableSales.vue'),
      },
    ],
  },
  {
    path: '/billing/reports/si-summary',
    component: () => import('#/layouts/iPadLayout.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'SI Summary',
      nav: {
        breadcrumbs: ['Modules', 'Billing', 'Reports'],
      },
    },
    children: [
      {
        path: '',
        name: 'billing-reports-si-summary',
        component: () => import('#/pages/billing/SiSummary.vue'),
      },
    ],
  },
];
