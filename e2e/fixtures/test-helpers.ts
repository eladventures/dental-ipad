import { Page, expect } from '@playwright/test';

/**
 * Test Helpers for DentaLemon iPad E2E Tests
 *
 * Common utility functions used across all test files.
 * Uses Playwright's recommended selectors (role-based, labels, text).
 */

// ============================================================================
// Navigation Helpers
// ============================================================================

/**
 * Navigate to a page and wait for it to load
 */
export async function navigateTo(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
}

/**
 * Click a sidebar navigation item by text
 */
export async function clickSidebarItem(page: Page, itemText: string) {
  await page.getByRole('link', { name: new RegExp(itemText, 'i') }).click();
  await page.waitForLoadState('networkidle');
}

/**
 * Verify the current URL contains the expected path
 */
export async function expectUrlContains(page: Page, path: string) {
  await expect(page).toHaveURL(new RegExp(path));
}

// ============================================================================
// Form Helpers
// ============================================================================

/**
 * Fill an input field by its label
 */
export async function fillByLabel(page: Page, label: string, value: string) {
  await page.getByLabel(new RegExp(label, 'i')).fill(value);
}

/**
 * Fill an input field by its placeholder
 */
export async function fillByPlaceholder(page: Page, placeholder: string, value: string) {
  await page.getByPlaceholder(new RegExp(placeholder, 'i')).fill(value);
}

/**
 * Click a button by its text
 */
export async function clickButton(page: Page, buttonText: string) {
  await page.getByRole('button', { name: new RegExp(buttonText, 'i') }).click();
}

/**
 * Select an option from a dropdown by label
 */
export async function selectOption(page: Page, label: string, value: string) {
  await page.getByLabel(new RegExp(label, 'i')).selectOption(value);
}

// ============================================================================
// Assertion Helpers
// ============================================================================

/**
 * Verify a heading with specific text is visible
 */
export async function expectHeadingVisible(page: Page, headingText: string) {
  await expect(page.getByRole('heading', { name: new RegExp(headingText, 'i') })).toBeVisible();
}

/**
 * Verify text is visible on the page
 */
export async function expectTextVisible(page: Page, text: string) {
  await expect(page.getByText(new RegExp(text, 'i'))).toBeVisible();
}

/**
 * Verify an element with specific role is visible
 */
export async function expectRoleVisible(page: Page, role: string, name?: string) {
  if (name) {
    await expect(page.getByRole(role as any, { name: new RegExp(name, 'i') })).toBeVisible();
  } else {
    await expect(page.getByRole(role as any).first()).toBeVisible();
  }
}

/**
 * Verify the page has no console errors
 */
export async function expectNoConsoleErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });

  // Return a function to check errors later
  return () => {
    const criticalErrors = errors.filter(
      (e) => !e.includes('404') && !e.includes('favicon')
    );
    expect(criticalErrors).toHaveLength(0);
  };
}

// ============================================================================
// Wait Helpers
// ============================================================================

/**
 * Wait for a specific element to be visible
 */
export async function waitForElement(page: Page, selector: string, timeout = 10000) {
  await page.locator(selector).waitFor({ state: 'visible', timeout });
}

/**
 * Wait for text to appear on the page
 */
export async function waitForText(page: Page, text: string, timeout = 10000) {
  await page.getByText(new RegExp(text, 'i')).waitFor({ state: 'visible', timeout });
}

/**
 * Wait for navigation to complete
 */
export async function waitForNavigation(page: Page) {
  await page.waitForLoadState('networkidle');
}

// ============================================================================
// Touch/Gesture Helpers (iPad-specific)
// ============================================================================

/**
 * Simulate a swipe gesture
 */
export async function swipe(
  page: Page,
  element: string,
  direction: 'left' | 'right' | 'up' | 'down',
  distance = 200
) {
  const el = page.locator(element).first();
  const box = await el.boundingBox();
  if (!box) return;

  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;

  let endX = startX;
  let endY = startY;

  switch (direction) {
    case 'left':
      endX = startX - distance;
      break;
    case 'right':
      endX = startX + distance;
      break;
    case 'up':
      endY = startY - distance;
      break;
    case 'down':
      endY = startY + distance;
      break;
  }

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(endX, endY, { steps: 10 });
  await page.mouse.up();
}

/**
 * Simulate a long press gesture
 */
export async function longPress(page: Page, element: string, duration = 500) {
  const el = page.locator(element).first();
  const box = await el.boundingBox();
  if (!box) return;

  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(duration);
  await page.mouse.up();
}

/**
 * Simulate pull-to-refresh gesture
 */
export async function pullToRefresh(page: Page) {
  await swipe(page, 'body', 'down', 300);
}

// ============================================================================
// Modal/Sheet Helpers
// ============================================================================

/**
 * Wait for a modal or bottom sheet to appear
 */
export async function waitForModal(page: Page) {
  await page.locator('[role="dialog"]').waitFor({ state: 'visible', timeout: 5000 });
}

/**
 * Close a modal by clicking outside or the close button
 */
export async function closeModal(page: Page) {
  // Try close button first
  const closeButton = page.getByRole('button', { name: /close|cancel|dismiss/i });
  if (await closeButton.isVisible()) {
    await closeButton.click();
  } else {
    // Press Escape as fallback
    await page.keyboard.press('Escape');
  }
}

/**
 * Confirm a modal action
 */
export async function confirmModal(page: Page) {
  await page.getByRole('button', { name: /confirm|ok|yes|save|submit/i }).click();
}

// ============================================================================
// Data Helpers
// ============================================================================

/**
 * Generate a unique test identifier
 */
export function generateTestId(): string {
  return `test-${Date.now()}-${Math.random().toString(36).substring(7)}`;
}

/**
 * Generate test patient data
 */
export function generateTestPatient() {
  const id = generateTestId();
  return {
    firstName: `TestFirst${id.slice(-4)}`,
    lastName: `TestLast${id.slice(-4)}`,
    email: `test${id.slice(-4)}@example.com`,
    phone: `555-${Math.floor(1000 + Math.random() * 9000)}`,
    birthdate: '1990-01-15',
    gender: 'Male',
  };
}

// ============================================================================
// Route Constants
// ============================================================================

export const ROUTES = {
  // Auth
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',

  // Home
  HOME: '/',
  INBOX: '/home/inbox',

  // Patients
  PATIENTS: '/patients',
  PATIENTS_NEW: '/patients/new',

  // Queue
  QUEUE: '/queue',
  QUEUE_BOARD: '/queueing/board',

  // EMR / Encounters
  EMR_QUEUES: '/emr/queues',
  EMR_PATIENTS: '/emr/patients',
  EMR_ENCOUNTERS: '/emr/encounters',
  ACTIVE_ENCOUNTERS: '/emr/active-encounters',

  // Billing
  BILLING_POS: '/billing/pos',
  BILLING_TRANSACTIONS: '/billing/transactions',
  BILLING_ACTIVE: '/billing/active-transactions',

  // Inventory
  INVENTORY_PRODUCTS: '/inventory/products',
  INVENTORY_ADJUSTMENTS: '/inventory/adjustments',

  // Analytics
  ANALYTICS: '/analytics/dashboard',

  // Settings
  SETTINGS: '/settings',
  AUDIT_LOGS: '/settings/audit-logs',

  // Registration
  REGISTRATION_QUEUES: '/registration/queues',
  REGISTRATION_PATIENTS: '/registration/patients',

  // Booking
  BOOKING: '/booking/bookings',
} as const;
