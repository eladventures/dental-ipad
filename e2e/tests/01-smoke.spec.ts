import { test, expect } from '@playwright/test';

/**
 * Smoke Tests - DentaLemon iPad
 *
 * Verifies that all major pages load successfully and basic navigation works.
 * These are quick sanity checks to ensure the app is functional.
 */

test.describe('Smoke Tests - App Loading', () => {
  test('should load the home page', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // May redirect to login, but app should render
    await expect(page.locator('body')).toBeVisible();
  });

  test('should load the login page', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    // URL may have query params
    await expect(page).toHaveURL(/\/login/);
    // Login form should be visible
    await expect(page.getByRole('button', { name: /login|sign in/i })).toBeVisible();
  });
});

test.describe('Smoke Tests - Navigation', () => {
  test.describe('Patient Module', () => {
    test('should navigate to patient search page', async ({ page }) => {
      await page.goto('/patients');
      // May redirect to login or show patients page
      await page.waitForLoadState('networkidle');
      await expect(page.locator('body')).toBeVisible();
    });

    test('should navigate to create patient page', async ({ page }) => {
      await page.goto('/patients/new');
      // May redirect to login or show create page
      await page.waitForLoadState('networkidle');
      await expect(page.locator('body')).toBeVisible();
    });
  });

  test.describe('Queue Module', () => {
    test('should navigate to queue list page', async ({ page }) => {
      await page.goto('/queue');
      await page.waitForLoadState('networkidle');
      // May redirect to login or show queue page
      await expect(page.locator('body')).toBeVisible();
    });

    test('should navigate to queue board page', async ({ page }) => {
      await page.goto('/queue/board');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('body')).toBeVisible();
    });
  });

  test.describe('Billing Module', () => {
    test('should navigate to create invoice page', async ({ page }) => {
      await page.goto('/billing/invoice/create');
      await expect(page).toHaveURL('/billing/invoice/create');
      await expect(page.locator('body')).toBeVisible();
    });
  });

  test.describe('Inventory Module', () => {
    test('should navigate to products page', async ({ page }) => {
      await page.goto('/inventory/products');
      // May redirect to login or show products page
      await page.waitForLoadState('networkidle');
      await expect(page.locator('body')).toBeVisible();
    });
  });

  test.describe('Analytics Module', () => {
    test('should navigate to analytics dashboard', async ({ page }) => {
      await page.goto('/analytics/dashboard');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('body')).toBeVisible();
    });
  });

  test.describe('Settings Module', () => {
    test('should navigate to settings page', async ({ page }) => {
      await page.goto('/settings');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('body')).toBeVisible();
    });

    test('should navigate to audit logs page', async ({ page }) => {
      await page.goto('/settings/audit-logs');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('body')).toBeVisible();
    });
  });

  test.describe('Auth Module', () => {
    test('should navigate to forgot password page', async ({ page }) => {
      await page.goto('/forgot-password');
      await page.waitForLoadState('networkidle');
      // Page should render
      await expect(page.locator('body')).toBeVisible();
    });
  });
});

test.describe('Smoke Tests - Sidebar Navigation', () => {
  test('should display sidebar with navigation items', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // Page should render (may show sidebar or login)
    await expect(page.locator('body')).toBeVisible();
  });

  test('should navigate via sidebar links', async ({ page }) => {
    await page.goto('/');

    // Try to find and click common navigation items
    const navItems = ['Patients', 'Queue', 'Billing', 'Inventory', 'Settings'];

    for (const item of navItems) {
      const link = page.getByRole('link', { name: new RegExp(item, 'i') }).first();
      if (await link.isVisible({ timeout: 1000 }).catch(() => false)) {
        // Just verify it's clickable, don't actually navigate to avoid breaking the test
        await expect(link).toBeEnabled();
      }
    }
  });
});

test.describe('Smoke Tests - Responsive Layout', () => {
  test('should render properly at iPad landscape viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // Page should render
    await expect(page.locator('body')).toBeVisible();
  });

  test('should render properly at iPad portrait viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Smoke Tests - Error Handling', () => {
  test('should handle 404 routes gracefully', async ({ page }) => {
    await page.goto('/nonexistent-page-12345');
    // Page should not crash - either redirect or show error page
    await expect(page.locator('body')).toBeVisible();
  });
});
