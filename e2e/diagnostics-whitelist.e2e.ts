import { test, expect, Page } from '@playwright/test';

/**
 * End-to-End Tests for Diagnostic Whitelist Feature
 * 
 * These tests cover the complete user journey for creating, managing,
 * and accessing whitelisted diagnostic tests from a user perspective.
 */

// Test data setup
const testUsers = {
  admin: {
    email: 'admin@testclinic.com',
    password: 'AdminPass123!',
    role: 'admin',
    name: 'Admin User',
  },
  doctor: {
    email: 'doctor@testclinic.com', 
    password: 'DoctorPass123!',
    role: 'attending_physician',
    name: 'Dr. John Smith',
    specialty: 'Cardiology',
  },
  specialist: {
    email: 'specialist@testclinic.com',
    password: 'SpecialistPass123!',
    role: 'specialist',
    name: 'Dr. Jane Doe',
    specialty: 'Medical Genetics',
  },
  nurse: {
    email: 'nurse@testclinic.com',
    password: 'NursePass123!',
    role: 'registered_nurse',
    name: 'Nurse Mary Johnson',
  },
};

const testData = {
  sensitiveTest: {
    name: 'BRCA Gene Analysis',
    category: 'genetics',
    description: 'Genetic screening for breast cancer susceptibility',
    sensitivityLevel: 'high',
  },
  regularTest: {
    name: 'Complete Blood Count',
    category: 'laboratory',
    description: 'Standard blood panel',
    sensitivityLevel: 'low',
  },
  emergencyTest: {
    name: 'Trauma Panel',
    category: 'emergency',
    description: 'Emergency trauma screening panel',
    allowEmergencyAccess: true,
  },
};

// Helper functions
async function loginUser(page: Page, user: typeof testUsers.admin) {
  await page.goto('/login');
  await page.fill('[data-testid="email-input"]', user.email);
  await page.fill('[data-testid="password-input"]', user.password);
  await page.click('[data-testid="login-button"]');
  await expect(page).toHaveURL('/dashboard');
}

async function navigateToTestManagement(page: Page) {
  await page.click('[data-testid="nav-diagnostics"]');
  await page.click('[data-testid="nav-test-management"]');
  await expect(page).toHaveURL('/diagnostics/tests');
}

async function createTestWithWhitelist(page: Page, testData: any, whitelistMembers: string[] = []) {
  await page.click('[data-testid="create-test-button"]');
  
  // Fill basic test information
  await page.fill('[data-testid="test-name-input"]', testData.name);
  await page.selectOption('[data-testid="test-category-select"]', testData.category);
  await page.fill('[data-testid="test-description-input"]', testData.description);

  // Enable whitelist if members provided
  if (whitelistMembers.length > 0) {
    await page.click('[data-testid="whitelist-toggle"]');
    
    // Add each member to whitelist
    for (const member of whitelistMembers) {
      await page.click('[data-testid="add-member-button"]');
      await page.selectOption('[data-testid="member-select"]', member);
      await page.click('[data-testid="confirm-add-member"]');
    }
  }

  await page.click('[data-testid="save-test-button"]');
  await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
}

test.describe('Diagnostic Whitelist E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Ensure clean state
    await page.goto('/');
  });

  test.describe('Admin Whitelist Management', () => {
    test('should create a whitelisted test with specific members', async ({ page }) => {
      await loginUser(page, testUsers.admin);
      await navigateToTestManagement(page);

      // Create test with whitelist
      await createTestWithWhitelist(
        page, 
        testData.sensitiveTest, 
        [testUsers.specialist.email, testUsers.doctor.email]
      );

      // Verify test appears in list with whitelist indicator
      const testRow = page.locator(`[data-testid="test-row-${testData.sensitiveTest.name}"]`);
      await expect(testRow).toBeVisible();
      await expect(testRow.locator('[data-testid="whitelist-badge"]')).toBeVisible();
      await expect(testRow.locator('[data-testid="whitelist-badge"]')).toContainText('2 members');
    });

    test('should edit whitelist members for existing test', async ({ page }) => {
      await loginUser(page, testUsers.admin);
      await navigateToTestManagement(page);

      // Find existing test and edit
      const testRow = page.locator(`[data-testid="test-row-${testData.sensitiveTest.name}"]`);
      await testRow.locator('[data-testid="edit-test-button"]').click();

      // Modify whitelist
      await page.click('[data-testid="manage-whitelist-button"]');
      
      // Remove one member
      await page.click('[data-testid="remove-member-doctor@testclinic.com"]');
      
      // Add new member
      await page.click('[data-testid="add-member-button"]');
      await page.selectOption('[data-testid="member-select"]', testUsers.nurse.email);
      await page.click('[data-testid="confirm-add-member"]');

      await page.click('[data-testid="save-whitelist-button"]');
      await expect(page.locator('[data-testid="success-message"]')).toBeVisible();

      // Verify changes
      await expect(testRow.locator('[data-testid="whitelist-badge"]')).toContainText('2 members');
    });

    test('should disable whitelist for a test', async ({ page }) => {
      await loginUser(page, testUsers.admin);
      await navigateToTestManagement(page);

      const testRow = page.locator(`[data-testid="test-row-${testData.sensitiveTest.name}"]`);
      await testRow.locator('[data-testid="edit-test-button"]').click();

      // Disable whitelist
      await page.click('[data-testid="whitelist-toggle"]');
      await page.click('[data-testid="save-test-button"]');

      // Verify whitelist badge is removed
      await expect(testRow.locator('[data-testid="whitelist-badge"]')).not.toBeVisible();
    });

    test('should show validation error for empty whitelist', async ({ page }) => {
      await loginUser(page, testUsers.admin);
      await navigateToTestManagement(page);

      await page.click('[data-testid="create-test-button"]');
      await page.fill('[data-testid="test-name-input"]', 'Empty Whitelist Test');
      await page.selectOption('[data-testid="test-category-select"]', 'laboratory');

      // Enable whitelist but don't add members
      await page.click('[data-testid="whitelist-toggle"]');
      await page.click('[data-testid="save-test-button"]');

      // Should show validation error
      await expect(page.locator('[data-testid="validation-error"]')).toBeVisible();
      await expect(page.locator('[data-testid="validation-error"]')).toContainText('At least one member must be selected');
    });
  });

  test.describe('User Access Control', () => {
    test('authorized user should access whitelisted test results', async ({ page }) => {
      // Login as specialist (who should be in whitelist)
      await loginUser(page, testUsers.specialist);

      // Navigate to test results
      await page.click('[data-testid="nav-diagnostics"]');
      await page.click('[data-testid="nav-test-results"]');

      // Find and view whitelisted test result
      const testResult = page.locator(`[data-testid="result-${testData.sensitiveTest.name}"]`);
      await expect(testResult).toBeVisible();
      
      // Should see access granted indicator
      await expect(testResult.locator('[data-testid="access-indicator"]')).toHaveClass(/authorized/);
      
      // Click to view results
      await testResult.click();

      // Should see full results, not redacted
      await expect(page.locator('[data-testid="test-results-content"]')).toBeVisible();
      await expect(page.locator('[data-testid="redacted-results"]')).not.toBeVisible();
    });

    test('unauthorized user should be denied access to whitelisted test', async ({ page }) => {
      // Login as nurse (who should NOT be in whitelist for genetic test)
      await loginUser(page, testUsers.nurse);

      await page.click('[data-testid="nav-diagnostics"]');
      await page.click('[data-testid="nav-test-results"]');

      const testResult = page.locator(`[data-testid="result-${testData.sensitiveTest.name}"]`);
      
      if (await testResult.isVisible()) {
        // Should see access denied indicator
        await expect(testResult.locator('[data-testid="access-indicator"]')).toHaveClass(/denied/);
        
        // Try to view results
        await testResult.click();

        // Should see redacted results
        await expect(page.locator('[data-testid="redacted-results"]')).toBeVisible();
        await expect(page.locator('[data-testid="redacted-results"]')).toContainText('REDACTED');
        
        // Should see request access button
        await expect(page.locator('[data-testid="request-access-button"]')).toBeVisible();
      } else {
        // Test might be completely hidden from unauthorized users
        await expect(testResult).not.toBeVisible();
      }
    });

    test('user should be able to request access to whitelisted test', async ({ page }) => {
      await loginUser(page, testUsers.nurse);

      await page.click('[data-testid="nav-diagnostics"]');
      await page.click('[data-testid="nav-test-results"]');

      const testResult = page.locator(`[data-testid="result-${testData.sensitiveTest.name}"]`);
      await testResult.click();

      // Request access
      await page.click('[data-testid="request-access-button"]');

      // Fill request form
      await page.fill('[data-testid="access-request-reason"]', 'Need access for patient care coordination');
      await page.click('[data-testid="submit-access-request"]');

      // Should show success message
      await expect(page.locator('[data-testid="request-submitted-message"]')).toBeVisible();
      await expect(page.locator('[data-testid="request-submitted-message"]')).toContainText('Access request submitted');
    });

    test('any user should access non-whitelisted tests', async ({ page }) => {
      await loginUser(page, testUsers.nurse);

      await page.click('[data-testid="nav-diagnostics"]');
      await page.click('[data-testid="nav-test-results"]');

      const testResult = page.locator(`[data-testid="result-${testData.regularTest.name}"]`);
      await expect(testResult).toBeVisible();
      
      // Should see unrestricted access indicator
      await expect(testResult.locator('[data-testid="access-indicator"]')).toHaveClass(/unrestricted/);
      
      await testResult.click();

      // Should see full results
      await expect(page.locator('[data-testid="test-results-content"]')).toBeVisible();
      await expect(page.locator('[data-testid="redacted-results"]')).not.toBeVisible();
    });
  });

  test.describe('Emergency Access Scenarios', () => {
    test('emergency physician should have override access', async ({ page }) => {
      // Setup emergency physician user
      const emergencyUser = {
        email: 'emergency@testclinic.com',
        password: 'EmergencyPass123!',
        role: 'emergency_physician',
        name: 'Dr. Emergency',
        department: 'emergency',
      };

      await loginUser(page, emergencyUser);

      // Navigate to emergency test
      await page.click('[data-testid="nav-diagnostics"]');
      await page.click('[data-testid="nav-emergency-tests"]');

      const emergencyTest = page.locator(`[data-testid="result-${testData.emergencyTest.name}"]`);
      await expect(emergencyTest).toBeVisible();

      // Should have emergency access even if not in whitelist
      await expect(emergencyTest.locator('[data-testid="emergency-access-indicator"]')).toBeVisible();
      
      await emergencyTest.click();

      // Should see emergency access notice
      await expect(page.locator('[data-testid="emergency-access-notice"]')).toBeVisible();
      await expect(page.locator('[data-testid="emergency-access-notice"]')).toContainText('Emergency Access Granted');

      // Should see full results
      await expect(page.locator('[data-testid="test-results-content"]')).toBeVisible();
    });

    test('should log emergency access for audit trail', async ({ page }) => {
      const emergencyUser = {
        email: 'emergency@testclinic.com',
        password: 'EmergencyPass123!',
        role: 'emergency_physician',
        name: 'Dr. Emergency',
      };

      await loginUser(page, emergencyUser);

      // Access emergency test
      await page.click('[data-testid="nav-diagnostics"]');
      await page.click('[data-testid="nav-emergency-tests"]');
      
      const emergencyTest = page.locator(`[data-testid="result-${testData.emergencyTest.name}"]`);
      await emergencyTest.click();

      // Confirm emergency access
      await page.click('[data-testid="confirm-emergency-access"]');

      // Should see audit confirmation
      await expect(page.locator('[data-testid="audit-logged-message"]')).toBeVisible();
      await expect(page.locator('[data-testid="audit-logged-message"]')).toContainText('Emergency access logged');
    });
  });

  test.describe('Healthcare Compliance', () => {
    test('should display HIPAA compliance warnings for sensitive tests', async ({ page }) => {
      await loginUser(page, testUsers.specialist);

      await page.click('[data-testid="nav-diagnostics"]');
      await page.click('[data-testid="nav-test-results"]');

      const sensitiveTest = page.locator(`[data-testid="result-${testData.sensitiveTest.name}"]`);
      await sensitiveTest.click();

      // Should show HIPAA compliance notice
      await expect(page.locator('[data-testid="hipaa-notice"]')).toBeVisible();
      await expect(page.locator('[data-testid="hipaa-notice"]')).toContainText('HIPAA-protected information');
      
      // Should require additional confirmation
      await expect(page.locator('[data-testid="acknowledge-hipaa"]')).toBeVisible();
      await page.click('[data-testid="acknowledge-hipaa"]');

      // Should then show results
      await expect(page.locator('[data-testid="test-results-content"]')).toBeVisible();
    });

    test('should show specialty requirements for restricted tests', async ({ page }) => {
      await loginUser(page, testUsers.doctor); // Cardiologist trying to access genetic test

      await page.click('[data-testid="nav-diagnostics"]');
      await page.click('[data-testid="nav-test-results"]');

      const geneticTest = page.locator(`[data-testid="result-${testData.sensitiveTest.name}"]`);
      
      if (await geneticTest.isVisible()) {
        await geneticTest.click();

        // Should show specialty requirements warning
        await expect(page.locator('[data-testid="specialty-warning"]')).toBeVisible();
        await expect(page.locator('[data-testid="specialty-warning"]')).toContainText('Medical Genetics');
      }
    });
  });

  test.describe('Real-time Updates and Notifications', () => {
    test('should update access when added to whitelist in real-time', async ({ page, context }) => {
      // Open two browser contexts - admin and user
      const adminPage = await context.newPage();
      const userPage = page;

      // User login and navigate to restricted test
      await loginUser(userPage, testUsers.nurse);
      await userPage.click('[data-testid="nav-diagnostics"]');
      await userPage.click('[data-testid="nav-test-results"]');

      const testResult = userPage.locator(`[data-testid="result-${testData.sensitiveTest.name}"]`);
      if (await testResult.isVisible()) {
        await testResult.click();
        // Should initially see access denied
        await expect(userPage.locator('[data-testid="redacted-results"]')).toBeVisible();
      }

      // Admin adds user to whitelist
      await loginUser(adminPage, testUsers.admin);
      await navigateToTestManagement(adminPage);
      
      const testRow = adminPage.locator(`[data-testid="test-row-${testData.sensitiveTest.name}"]`);
      await testRow.locator('[data-testid="edit-test-button"]').click();
      await adminPage.click('[data-testid="manage-whitelist-button"]');
      await adminPage.click('[data-testid="add-member-button"]');
      await adminPage.selectOption('[data-testid="member-select"]', testUsers.nurse.email);
      await adminPage.click('[data-testid="confirm-add-member"]');
      await adminPage.click('[data-testid="save-whitelist-button"]');

      // User should get real-time notification and access update
      await expect(userPage.locator('[data-testid="access-granted-notification"]')).toBeVisible({ timeout: 10000 });
      
      // Refresh the test result view
      await userPage.reload();
      await testResult.click();
      
      // Should now see full results
      await expect(userPage.locator('[data-testid="test-results-content"]')).toBeVisible();
      await expect(userPage.locator('[data-testid="redacted-results"]')).not.toBeVisible();

      await adminPage.close();
    });
  });

  test.describe('Mobile Responsiveness', () => {
    test('should work correctly on mobile devices', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });

      await loginUser(page, testUsers.admin);
      await navigateToTestManagement(page);

      // Mobile-specific create test flow
      await page.click('[data-testid="mobile-create-test-button"]');
      
      // Should use mobile-optimized form layout
      await expect(page.locator('[data-testid="mobile-test-form"]')).toBeVisible();
      
      await page.fill('[data-testid="test-name-input"]', 'Mobile Test');
      await page.selectOption('[data-testid="test-category-select"]', 'laboratory');
      
      // Mobile whitelist management
      await page.click('[data-testid="whitelist-toggle"]');
      await page.click('[data-testid="mobile-add-member-button"]');
      
      // Should show mobile member picker
      await expect(page.locator('[data-testid="mobile-member-picker"]')).toBeVisible();
      
      await page.click(`[data-testid="select-member-${testUsers.doctor.email}"]`);
      await page.click('[data-testid="confirm-member-selection"]');
      
      await page.click('[data-testid="save-test-button"]');
      
      // Should show success on mobile
      await expect(page.locator('[data-testid="mobile-success-message"]')).toBeVisible();
    });
  });

  test.describe('Performance and Load Testing', () => {
    test('should handle large whitelist efficiently', async ({ page }) => {
      await loginUser(page, testUsers.admin);
      await navigateToTestManagement(page);

      await page.click('[data-testid="create-test-button"]');
      await page.fill('[data-testid="test-name-input"]', 'Large Whitelist Test');
      await page.selectOption('[data-testid="test-category-select"]', 'laboratory');
      
      await page.click('[data-testid="whitelist-toggle"]');

      // Add many members quickly
      const startTime = Date.now();
      
      for (let i = 0; i < 50; i++) {
        await page.click('[data-testid="add-member-button"]');
        await page.selectOption('[data-testid="member-select"]', `member${i}@testclinic.com`);
        await page.click('[data-testid="confirm-add-member"]');
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Should complete within reasonable time
      expect(duration).toBeLessThan(30000); // 30 seconds

      await page.click('[data-testid="save-test-button"]');
      await expect(page.locator('[data-testid="success-message"]')).toBeVisible();

      // Verify member count
      const testRow = page.locator('[data-testid="test-row-Large Whitelist Test"]');
      await expect(testRow.locator('[data-testid="whitelist-badge"]')).toContainText('50 members');
    });
  });

  test.describe('Error Handling', () => {
    test('should handle network errors gracefully', async ({ page }) => {
      await loginUser(page, testUsers.admin);
      await navigateToTestManagement(page);

      // Simulate network failure
      await page.route('**/api/tests', route => route.abort());

      await page.click('[data-testid="create-test-button"]');
      await page.fill('[data-testid="test-name-input"]', 'Network Error Test');
      await page.click('[data-testid="save-test-button"]');

      // Should show error message
      await expect(page.locator('[data-testid="network-error-message"]')).toBeVisible();
      await expect(page.locator('[data-testid="network-error-message"]')).toContainText('Network error');
      
      // Should offer retry option
      await expect(page.locator('[data-testid="retry-button"]')).toBeVisible();
    });

    test('should handle concurrent editing conflicts', async ({ page, context }) => {
      const adminPage1 = page;
      const adminPage2 = await context.newPage();

      // Both admins edit the same test simultaneously
      await loginUser(adminPage1, testUsers.admin);
      await loginUser(adminPage2, testUsers.admin);

      await navigateToTestManagement(adminPage1);
      await navigateToTestManagement(adminPage2);

      const testRow1 = adminPage1.locator(`[data-testid="test-row-${testData.sensitiveTest.name}"]`);
      const testRow2 = adminPage2.locator(`[data-testid="test-row-${testData.sensitiveTest.name}"]`);

      await testRow1.locator('[data-testid="edit-test-button"]').click();
      await testRow2.locator('[data-testid="edit-test-button"]').click();

      // First admin saves changes
      await adminPage1.click('[data-testid="manage-whitelist-button"]');
      await adminPage1.click('[data-testid="add-member-button"]');
      await adminPage1.selectOption('[data-testid="member-select"]', testUsers.nurse.email);
      await adminPage1.click('[data-testid="confirm-add-member"]');
      await adminPage1.click('[data-testid="save-whitelist-button"]');

      // Second admin tries to save - should get conflict warning
      await adminPage2.click('[data-testid="save-test-button"]');
      await expect(adminPage2.locator('[data-testid="conflict-warning"]')).toBeVisible();
      await expect(adminPage2.locator('[data-testid="conflict-warning"]')).toContainText('Test has been modified');

      await adminPage2.close();
    });
  });
});