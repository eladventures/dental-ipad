import type { RouteRecordRaw } from 'vue-router';

/**
 * Redirect Routes
 *
 * This file contains redirect routes to fix broken navigation links.
 * Each redirect ensures that users clicking on sidebar items or internal
 * links are properly directed to the correct destination.
 */
export default [
  // Sidebar: /billing -> /billing/pos (main billing interface)
  {
    path: '/billing',
    redirect: '/billing/pos',
  },

  // Sidebar: /inventory -> /inventory/products (main inventory interface)
  {
    path: '/inventory',
    redirect: '/inventory/products',
  },

  // ClinicalDashboard: /treatment-plans -> /emr/active-encounters (closest equivalent)
  // TODO: Create a proper treatment plans page when the feature is implemented
  {
    path: '/treatment-plans',
    redirect: '/emr/active-encounters',
  },

  // AppHeader profile dropdown: /profile -> /settings/accounts/profile
  {
    path: '/profile',
    redirect: '/settings/accounts/profile',
  },

  // SettingsPage: /settings/profile -> /settings/accounts/profile
  {
    path: '/settings/profile',
    redirect: '/settings/accounts/profile',
  },
] as RouteRecordRaw[];
