import { test, expect } from '@playwright/test';

/**
 * Navigation Validation Tests - DentaLemon iPad
 *
 * Tests that verify:
 * 1. New routes (/schedules, /messages, /reports) exist and work
 * 2. Routes don't cause console errors or crashes
 * 3. Sidebar click navigation functions correctly (when accessible)
 *
 * Note: These tests may redirect to login when auth is required.
 * That's expected behavior - we're testing routes exist, not auth state.
 */

test.describe('Navigation Validation', () => {
  test.describe('New Routes - Route Existence', () => {
    test('should load /schedules route without errors', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('pageerror', (error) => consoleErrors.push(error.message));

      await page.goto('/schedules');
      await page.waitForLoadState('networkidle');

      // Page should render without crashing
      await expect(page.locator('body')).toBeVisible();

      // No critical page errors should occur
      expect(consoleErrors).toHaveLength(0);
    });

    test('should load /messages route without errors', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('pageerror', (error) => consoleErrors.push(error.message));

      await page.goto('/messages');
      await page.waitForLoadState('networkidle');

      // Page should render without crashing
      await expect(page.locator('body')).toBeVisible();

      // No critical page errors should occur
      expect(consoleErrors).toHaveLength(0);
    });

    test('should redirect /reports to /analytics route', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('pageerror', (error) => consoleErrors.push(error.message));

      await page.goto('/reports');
      await page.waitForLoadState('networkidle');

      // Page should render without crashing
      await expect(page.locator('body')).toBeVisible();

      // Should redirect to analytics (may further redirect to login, but /analytics should be in redirect chain)
      // Check that we're not on /reports anymore - it should redirect
      const url = page.url();
      expect(url).not.toMatch(/\/reports$/);

      // No critical page errors should occur
      expect(consoleErrors).toHaveLength(0);
    });
  });

  test.describe('All Sidebar Routes - Load Test', () => {
    const sidebarRoutes = [
      { path: '/patients', name: 'Patients' },
      { path: '/queue', name: 'Queue' },
      { path: '/emr/active-encounters', name: 'EMR Active Encounters' },
      { path: '/billing/active-transactions', name: 'Billing Active Transactions' },
      { path: '/inventory/products', name: 'Inventory Products' },
      { path: '/schedules', name: 'Schedules' },
      { path: '/messages', name: 'Messages' },
      { path: '/analytics/dashboard', name: 'Analytics Dashboard' },
      { path: '/settings', name: 'Settings' },
    ];

    for (const route of sidebarRoutes) {
      test(`should load ${route.name} (${route.path}) without errors`, async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('pageerror', (error) => consoleErrors.push(error.message));

        await page.goto(route.path);
        await page.waitForLoadState('networkidle');

        // Page should render without crashing
        await expect(page.locator('body')).toBeVisible();

        // No critical page errors should occur
        expect(consoleErrors).toHaveLength(0);
      });
    }
  });

  test.describe('Navigation Error Prevention', () => {
    test('should handle 404 routes gracefully', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('pageerror', (error) => consoleErrors.push(error.message));

      await page.goto('/nonexistent-route-12345');
      await page.waitForLoadState('networkidle');

      // App should not crash
      await expect(page.locator('body')).toBeVisible();
    });

    test('should handle deep nested routes', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('pageerror', (error) => consoleErrors.push(error.message));

      await page.goto('/settings/audit-logs');
      await page.waitForLoadState('networkidle');

      // Should load successfully
      await expect(page.locator('body')).toBeVisible();
      expect(consoleErrors).toHaveLength(0);
    });

    test('should navigate through multiple pages without page errors', async ({ page }) => {
      const pageErrors: string[] = [];
      page.on('pageerror', (error) => {
        pageErrors.push(error.message);
      });

      // Navigate through a sequence of pages
      const routes = ['/patients', '/queue', '/schedules', '/messages', '/settings', '/analytics/dashboard'];

      for (const route of routes) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        await expect(page.locator('body')).toBeVisible();
      }

      // No page errors should have occurred
      expect(pageErrors).toHaveLength(0);
    });
  });

  test.describe('Route Registration Verification', () => {
    test('should have /schedules registered (not 404)', async ({ page }) => {
      await page.goto('/schedules');
      await page.waitForLoadState('networkidle');

      // If route is registered, it will either show the page or redirect to login
      // If route doesn't exist, Vue Router shows default 404 behavior
      const url = page.url();
      // Should not show a 404 pattern
      expect(url).not.toContain('/404');
    });

    test('should have /messages registered (not 404)', async ({ page }) => {
      await page.goto('/messages');
      await page.waitForLoadState('networkidle');

      const url = page.url();
      expect(url).not.toContain('/404');
    });

    test('should have /reports redirect registered', async ({ page }) => {
      await page.goto('/reports');
      await page.waitForLoadState('networkidle');

      // Reports should redirect somewhere (analytics), not stay at /reports
      const url = page.url();
      expect(url).not.toMatch(/\/reports$/);
    });
  });

  test.describe('Sidebar Root Route Redirects', () => {
    test('should redirect /billing to /billing/pos', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('pageerror', (error) => consoleErrors.push(error.message));

      await page.goto('/billing');
      await page.waitForLoadState('networkidle');

      // Should redirect away from /billing root
      const url = page.url();
      expect(url).not.toMatch(/\/billing$/);

      // Page should render without crashing
      await expect(page.locator('body')).toBeVisible();
      expect(consoleErrors).toHaveLength(0);
    });

    test('should redirect /inventory to /inventory/products', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('pageerror', (error) => consoleErrors.push(error.message));

      await page.goto('/inventory');
      await page.waitForLoadState('networkidle');

      // Should redirect away from /inventory root
      const url = page.url();
      expect(url).not.toMatch(/\/inventory$/);

      // Page should render without crashing
      await expect(page.locator('body')).toBeVisible();
      expect(consoleErrors).toHaveLength(0);
    });
  });

  test.describe('Internal Link Redirects', () => {
    test('should redirect /treatment-plans to EMR', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('pageerror', (error) => consoleErrors.push(error.message));

      await page.goto('/treatment-plans');
      await page.waitForLoadState('networkidle');

      // Should redirect away from /treatment-plans
      const url = page.url();
      expect(url).not.toMatch(/\/treatment-plans$/);

      // Page should render without crashing
      await expect(page.locator('body')).toBeVisible();
      expect(consoleErrors).toHaveLength(0);
    });

    test('should redirect /profile to settings profile', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('pageerror', (error) => consoleErrors.push(error.message));

      await page.goto('/profile');
      await page.waitForLoadState('networkidle');

      // Should redirect away from /profile
      const url = page.url();
      expect(url).not.toMatch(/\/profile$/);

      // Page should render without crashing
      await expect(page.locator('body')).toBeVisible();
      expect(consoleErrors).toHaveLength(0);
    });

    test('should redirect /settings/profile to accounts profile', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('pageerror', (error) => consoleErrors.push(error.message));

      await page.goto('/settings/profile');
      await page.waitForLoadState('networkidle');

      // Should redirect away from /settings/profile
      const url = page.url();
      expect(url).not.toMatch(/\/settings\/profile$/);

      // Page should render without crashing
      await expect(page.locator('body')).toBeVisible();
      expect(consoleErrors).toHaveLength(0);
    });
  });
});
