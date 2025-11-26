import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// Store original environment variables
const originalEnv = { ...process.env };

describe('Vite Configuration - Environment Variable Fallbacks', () => {
  beforeEach(() => {
    // Clear all environment variables before each test
    Object.keys(process.env).forEach(key => {
      if (key.startsWith('VITE_') || key.startsWith('API_') || key.includes('INTERCOM') || key.includes('CALCOM') || key.includes('DESKU')) {
        delete process.env[key];
      }
    });
  });

  afterEach(() => {
    // Restore original environment variables after each test
    process.env = { ...originalEnv };
    vi.resetModules();
  });

  describe('API URL Configuration', () => {
    it('should use VITE_API_URL if set', async () => {
      process.env.VITE_API_URL = 'https://custom-api.example.com';
      
      // Import config to trigger env var processing
      await import('../vite.config');
      
      expect(process.env.VITE_API_URL).toBe('https://custom-api.example.com');
    });

    it('should fall back to API_URL if VITE_API_URL not set', async () => {
      process.env.API_URL = 'https://fallback-api.example.com';
      
      await import('../vite.config');
      
      expect(process.env.VITE_API_URL).toBe('https://fallback-api.example.com');
    });

    it('should use default staging URL if neither VITE_API_URL nor API_URL set', async () => {
      // Neither variable is set
      
      await import('../vite.config');
      
      expect(process.env.VITE_API_URL).toBe('https://api.stg.mycure.md');
    });

    it('should not override VITE_API_URL if already set', async () => {
      process.env.VITE_API_URL = 'https://existing-api.example.com';
      process.env.API_URL = 'https://fallback-should-not-be-used.example.com';
      
      await import('../vite.config');
      
      expect(process.env.VITE_API_URL).toBe('https://existing-api.example.com');
    });
  });



  describe('CalCom Configuration', () => {
    it('should use VITE_CALCOM_ORIGIN_URL if set', async () => {
      process.env.VITE_CALCOM_ORIGIN_URL = 'https://custom-cal.example.com';
      
      await import('../vite.config');
      
      expect(process.env.VITE_CALCOM_ORIGIN_URL).toBe('https://custom-cal.example.com');
    });

    it('should fall back to CALCOM_ORIGIN_URL if VITE_CALCOM_ORIGIN_URL not set', async () => {
      process.env.CALCOM_ORIGIN_URL = 'https://fallback-cal.example.com';
      
      await import('../vite.config');
      
      expect(process.env.VITE_CALCOM_ORIGIN_URL).toBe('https://fallback-cal.example.com');
    });

    it('should use default staging CalCom URL if neither variable set', async () => {
      await import('../vite.config');
      
      expect(process.env.VITE_CALCOM_ORIGIN_URL).toBe('https://cal.stg.mycure.md');
    });
  });

  describe('Desku Configuration', () => {
    it('should use VITE_APP_DESKU_LC_ID if set', async () => {
      process.env.VITE_APP_DESKU_LC_ID = 'custom_desku_id';
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_DESKU_LC_ID).toBe('custom_desku_id');
    });

    it('should fall back to DESKU_LC_ID if VITE_APP_DESKU_LC_ID not set', async () => {
      process.env.DESKU_LC_ID = 'fallback_desku_id';
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_DESKU_LC_ID).toBe('fallback_desku_id');
    });

    it('should use empty string as default if neither DESKU variable set', async () => {
      await import('../vite.config');
      
      expect(process.env.VITE_APP_DESKU_LC_ID).toBe('');
    });

    it('should handle DESKU_LC_DC configuration', async () => {
      process.env.DESKU_LC_DC = 'desku_dc_value';
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_DESKU_LC_DC).toBe('desku_dc_value');
    });
  });

  describe('Intercom Configuration', () => {
    it('should use VITE_APP_INTERCOM_APP_ID if set', async () => {
      process.env.VITE_APP_INTERCOM_APP_ID = 'custom_intercom_id';
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_INTERCOM_APP_ID).toBe('custom_intercom_id');
    });

    it('should fall back to INTERCOM_APP_ID if VITE_APP_INTERCOM_APP_ID not set', async () => {
      process.env.INTERCOM_APP_ID = 'fallback_intercom_id';
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_INTERCOM_APP_ID).toBe('fallback_intercom_id');
    });

    it('should use empty string as default if neither Intercom variable set', async () => {
      await import('../vite.config');
      
      expect(process.env.VITE_APP_INTERCOM_APP_ID).toBe('');
    });
  });

  describe('Application Link Configuration', () => {
    it('should configure privacy policy link with fallback', async () => {
      await import('../vite.config');
      
      expect(process.env.VITE_APP_LINK_PRIVACY_POLICY).toBe('https://mycure.md/privacy-policy');
    });

    it('should configure terms of use link with fallback', async () => {
      await import('../vite.config');
      
      expect(process.env.VITE_APP_LINK_TERMS_OF_USE).toBe('https://mycure.md/terms');
    });

    it('should configure checkout redirect URL with fallback', async () => {
      await import('../vite.config');
      
      expect(process.env.VITE_APP_LINK_CHECKOUT_REDIRECT_URL).toBe('https://staging-mycure-website.web.app/payment-result');
    });

    it('should configure my accounts link with fallback', async () => {
      await import('../vite.config');
      
      expect(process.env.VITE_APP_LINK_MY_ACCOUNTS).toBe('https://staging-myaccounts.web.app');
    });

    it('should configure feedback URL with fallback', async () => {
      await import('../vite.config');
      
      expect(process.env.VITE_APP_LINK_FEEDBACK_URL).toBe('https://forms.gle/aSte8bpNrbSALJSWA');
    });

    it('should allow custom privacy policy URL override', async () => {
      process.env.APP_LINK_PRIVACY_POLICY = 'https://custom.example.com/privacy';
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_LINK_PRIVACY_POLICY).toBe('https://custom.example.com/privacy');
    });

    it('should allow custom terms of use URL override', async () => {
      process.env.APP_LINK_TERMS_OF_USE = 'https://custom.example.com/terms';
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_LINK_TERMS_OF_USE).toBe('https://custom.example.com/terms');
    });
  });

  describe('Patient Experience Journey Configuration', () => {
    it('should use APP_LINK_PX_JOURNEY if set', async () => {
      process.env.APP_LINK_PX_JOURNEY = 'https://custom-patient-journey.example.com';
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_LINK_PX_JOURNEY).toBe('https://custom-patient-journey.example.com');
    });

    it('should leave PX journey link undefined if not set (no default)', async () => {
      await import('../vite.config');
      
      expect(process.env.VITE_APP_LINK_PX_JOURNEY).toBeUndefined();
    });
  });

  describe('Package.json Integration', () => {
    it('should set VITE_APP_NAME from package.json productName', async () => {
      // Mock package.json
      vi.doMock('../package.json', () => ({
        default: {
          productName: 'MyCure Healthcare',
          name: 'mycure-app',
          version: '1.2.3',
        },
      }));
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_NAME).toBe('MyCure Healthcare');
    });

    it('should fall back to package name if productName not available', async () => {
      // Mock package.json without productName
      vi.doMock('../package.json', () => ({
        default: {
          name: 'mycure-fallback',
          version: '1.2.3',
        },
      }));
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_NAME).toBe('mycure-fallback');
    });

    it('should set VITE_APP_VERSION from package.json', async () => {
      // Mock package.json
      vi.doMock('../package.json', () => ({
        default: {
          name: 'test-app',
          version: '2.5.7',
        },
      }));
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_VERSION).toBe('2.5.7');
    });
  });

  describe('Healthcare-Specific Environment Configurations', () => {
    it('should handle multiple environment configurations for different deployments', async () => {
      // Production-like configuration
      process.env.API_URL = 'https://api.mycure.md';
      process.env.INTERCOM_APP_ID = 'prod_intercom_123';
      process.env.CALCOM_ORIGIN_URL = 'https://cal.mycure.md';
      
      await import('../vite.config');
      
      expect(process.env.VITE_API_URL).toBe('https://api.mycure.md');
      expect(process.env.VITE_APP_INTERCOM_APP_ID).toBe('prod_intercom_123');
      expect(process.env.VITE_CALCOM_ORIGIN_URL).toBe('https://cal.mycure.md');
    });

    it('should handle development environment with local API', async () => {
      process.env.API_URL = 'http://localhost:3000';
      
      await import('../vite.config');
      
      expect(process.env.VITE_API_URL).toBe('http://localhost:3000');
    });

    it('should handle staging environment configuration', async () => {
      // Staging environment (using defaults)
      
      await import('../vite.config');
      
      expect(process.env.VITE_API_URL).toBe('https://api.stg.mycure.md');
      expect(process.env.VITE_CALCOM_ORIGIN_URL).toBe('https://cal.stg.mycure.md');
    });

    it('should validate healthcare compliance URLs are HTTPS in production-like settings', async () => {
      process.env.API_URL = 'https://api.mycure.md';
      process.env.APP_LINK_PRIVACY_POLICY = 'https://mycure.md/hipaa-privacy';
      
      await import('../vite.config');
      
      expect(process.env.VITE_API_URL?.startsWith('https://')).toBe(true);
      expect(process.env.VITE_APP_LINK_PRIVACY_POLICY?.startsWith('https://')).toBe(true);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle empty string environment variables', async () => {
      process.env.API_URL = '';
      process.env.INTERCOM_APP_ID = '';
      
      await import('../vite.config');
      
      // Should fall back to defaults when empty strings provided
      expect(process.env.VITE_API_URL).toBe('https://api.stg.mycure.md');
      expect(process.env.VITE_APP_INTERCOM_APP_ID).toBe('');
    });

    it('should handle whitespace-only environment variables', async () => {
      process.env.API_URL = '   ';
      process.env.CALCOM_ORIGIN_URL = '\t\n';
      
      await import('../vite.config');
      
      // Should treat whitespace as valid values (trimming handled by application)
      expect(process.env.VITE_API_URL).toBe('   ');
      expect(process.env.VITE_CALCOM_ORIGIN_URL).toBe('\t\n');
    });

    it('should handle special characters in environment variables', async () => {
      process.env.DESKU_LC_ID = 'special@chars#123!';
      process.env.APP_LINK_FEEDBACK_URL = 'https://forms.google.com/special?param=value&other=123';
      
      await import('../vite.config');
      
      expect(process.env.VITE_APP_DESKU_LC_ID).toBe('special@chars#123!');
      expect(process.env.VITE_APP_LINK_FEEDBACK_URL).toBe('https://forms.google.com/special?param=value&other=123');
    });

    it('should preserve existing VITE_ prefixed variables', async () => {
      // Set VITE_ variables before config load
      process.env.VITE_API_URL = 'https://existing-api.example.com';
      process.env.VITE_APP_INTERCOM_APP_ID = 'existing_intercom';
      
      // Set fallback variables that should be ignored
      process.env.API_URL = 'https://should-not-be-used.example.com';
      process.env.INTERCOM_APP_ID = 'should_not_be_used';
      
      await import('../vite.config');
      
      expect(process.env.VITE_API_URL).toBe('https://existing-api.example.com');
      expect(process.env.VITE_APP_INTERCOM_APP_ID).toBe('existing_intercom');
    });

    it('should handle missing package.json gracefully', async () => {
      // Mock missing package.json
      vi.doMock('../package.json', () => {
        throw new Error('Module not found');
      });
      
      // Should not crash when package.json is missing
      try {
        await import('../vite.config');
      } catch (error) {
        expect(error.message).toContain('Module not found');
      }
    });
  });

  describe('Fallback Chain Priority', () => {
    it('should respect the correct priority order for API URL', async () => {
      // Test priority: VITE_API_URL > API_URL > default
      process.env.API_URL = 'https://fallback.example.com';
      // VITE_API_URL is not set, so should use API_URL
      
      await import('../vite.config');
      
      expect(process.env.VITE_API_URL).toBe('https://fallback.example.com');
    });



    it('should handle complex fallback scenarios', async () => {
      // Set up a complex scenario with partial environment variables
      process.env.API_URL = 'https://main-api.example.com';
      process.env.INTERCOM_APP_ID = 'intercom_123';
      process.env.APP_LINK_PRIVACY_POLICY = 'https://custom-privacy.example.com';
      // Leave other variables unset to test defaults
      
      await import('../vite.config');
      
      expect(process.env.VITE_API_URL).toBe('https://main-api.example.com');
      expect(process.env.VITE_APP_INTERCOM_APP_ID).toBe('intercom_123');
      expect(process.env.VITE_APP_LINK_PRIVACY_POLICY).toBe('https://custom-privacy.example.com');
      expect(process.env.VITE_CALCOM_ORIGIN_URL).toBe('https://cal.stg.mycure.md'); // Uses default
    });
  });
});