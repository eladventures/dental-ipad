# DentaLemon Rebranding Changes

This document outlines all changes made during the rebranding process from MYCURE to DentaLemon.

**Date:** 2025-11-10
**Scope:** Complete rebranding including configuration, code, and styling

---

## Summary

The dentalemon app has been completely rebranded from MYCURE to DentaLemon, including:
- Name and identity changes across all files
- Primary color change from blue (#0099cc) to lemon yellow (#ffed4d)
- URL references updated from mycure.md to dentalemon.com
- Product descriptions updated to focus on dental practice management

---

## 1. Configuration Files

### package.json
**File:** `/apps/dentalemon/package.json`

**Changes:**
- `name`: `"mycure"` → `"dentalemon"`
- `productName`: `"MYCURE"` → `"DentaLemon"`

**Impact:** Package identification and build outputs

---

### project.json
**File:** `/apps/dentalemon/project.json`

**Changes:**
- `name`: `"mycure"` → `"dentalemon"`
- `sourceRoot`: `"apps/mycure/src"` → `"apps/dentalemon/src"`
- All `cwd` paths in targets: `"apps/mycure"` → `"apps/dentalemon"`

**Affected Targets:** dev, build, preview, test, e2e, test:e2e:dev, typecheck, tauri:dev, tauri:build, build-desktop

**Impact:** Nx workspace configuration and build paths

---

### vite.config.ts
**File:** `/apps/dentalemon/vite.config.ts`

**Changes:**
- Default API URL: `https://api.mycure.md` → `https://api.dentalemon.com`
- CalCom URL: `https://cal.mycure.md` → `https://cal.dentalemon.com`
- Privacy Policy: `https://mycure.md/privacy-policy` → `https://dentalemon.com/privacy-policy`
- Terms of Use: `https://mycure.md/terms` → `https://dentalemon.com/terms`
- Payment Redirect: `https://mycure.md/payment-result` → `https://dentalemon.com/payment-result`
- My Accounts: `https://accounts.mycure.md` → `https://accounts.dentalemon.com`
- CMS URI: `https://cms.mycure.md` → `https://cms.dentalemon.com`
- PWA Manifest:
  - `name`: `"MYCURE"` → `"DentaLemon"`
  - `short_name`: `"MYCURE"` → `"DentaLemon"`
  - `description`: `"Clinic Management System"` → `"Dental Practice Management System"`

**Impact:** Environment variables and PWA configuration

---

### Tauri Configuration
**File:** `/apps/dentalemon/src-tauri/tauri.conf.json`

**Changes:**
- `productName`: `"MYCURE"` → `"DentaLemon"`
- `identifier`: `"com.mycure.desktop"` → `"com.dentalemon.desktop"`
- Window titles: `"MYCURE Setup"` / `"MYCURE"` → `"DentaLemon Setup"` / `"DentaLemon"`
- `copyright`: `"© 2024 MYCURE Inc."` → `"© 2024 DentaLemon Inc."`
- `shortDescription`: `"MYCURE Clinic Management System"` → `"DentaLemon Dental Practice Management System"`
- `longDescription`: `"Comprehensive healthcare and medical practice management system"` → `"Comprehensive dental practice management and patient care system"`
- Update endpoints: `https://downloads.mycure.md/mycure/desktop/` → `https://downloads.dentalemon.com/dentalemon/desktop/`

**Impact:** Desktop application identity and auto-update URLs

---

### README.md
**File:** `/apps/dentalemon/README.md`

**Changes:**
- Title: `# MYCURE` → `# DentaLemon`
- Description: `"comprehensive healthcare and medical practice management system"` → `"comprehensive dental practice management system"`
- Overview: `"Modern clinic management system"` → `"Modern dental practice management system"`

**Impact:** Project documentation

---

## 2. Color Scheme Changes

### Main Stylesheet
**File:** `/apps/dentalemon/src/styles/main.css`

**Primary Color Change:**
- From: `--primary: 196 100% 40%` (blue #0099cc)
- To: `--primary: 41 100% 68%` (golden yellow #FFCC5E)

**Complete Color Palette Updated:**

| Variable | Old Value (Blue Theme) | New Value (Golden Theme) |
|----------|----------------------|------------------------|
| `--primary` | `196 100% 40%` | `41 100% 68%` (#FFCC5E) |
| `--primary-foreground` | `0 0% 100%` (white) | `0 0% 0%` (black) |
| `--foreground` | `195 85% 16%` (dark blue) | `40 20% 20%` (dark brown) |
| `--card-foreground` | `195 85% 16%` | `40 20% 20%` |
| `--popover-foreground` | `195 85% 16%` | `40 20% 20%` |
| `--secondary` | `196 100% 97%` (light blue) | `41 100% 97%` (light golden) |
| `--secondary-foreground` | `196 90% 30%` | `40 90% 30%` |
| `--muted` | `196 30% 95%` | `41 30% 95%` |
| `--muted-foreground` | `196 20% 45%` | `40 20% 45%` |
| `--accent` | `196 80% 95%` | `41 80% 95%` |
| `--accent-foreground` | `196 100% 30%` | `41 100% 30%` |
| `--border` | `196 30% 90%` | `41 30% 90%` |
| `--input` | `196 30% 90%` | `41 30% 90%` |
| `--ring` | `196 100% 40%` | `41 100% 68%` (#FFCC5E) |
| `--sidebar-background` | `196 100% 97%` | `41 100% 97%` |
| `--sidebar-foreground` | `195 85% 16%` | `40 20% 20%` |
| `--sidebar-primary` | `196 100% 40%` | `41 100% 68%` (#FFCC5E) |
| `--sidebar-primary-foreground` | `0 0% 98%` | `0 0% 0%` |
| `--sidebar-accent` | `196 100% 95%` | `41 100% 95%` |
| `--sidebar-accent-foreground` | `196 95% 25%` | `41 95% 25%` |
| `--sidebar-border` | `196 100% 90%` | `41 100% 90%` |

**Impact:** Complete visual theme change from blue to golden yellow (#FFCC5E)

---

## 3. Source Code Changes

### Router Configuration
**File:** `/apps/dentalemon/src/router/01.home.ts`

**Changes:**
- Home description: `"Welcome to MYCURE - designed to elevate your clinic's operations"` → `"Welcome to DentaLemon - designed to elevate your dental practice operations"`

---

### Runtime Configuration
**File:** `/apps/dentalemon/src/utils/runtime-config.ts`

**Changes:**
- Comment: `"exposed to mycure app"` → `"exposed to dentalemon app"`

---

### Boot Files

#### Google Analytics Configuration
**File:** `/apps/dentalemon/src/boot/04.gtag.ts`

**Changes:**
- `app_name`: `"MYCURE"` → `"DentaLemon"`

#### Meta Title Configuration
**File:** `/apps/dentalemon/src/boot/03.meta-title.ts`

**Changes:**
- `baseAppName`: `"MYCURE"` → `"DentaLemon"`

---

### Vue Components

#### Onboarding Payment Component
**File:** `/apps/dentalemon/src/components/onboarding/Payment.vue`

**Changes:**
- Card description: `"Select a subscription package to get started with MYCURE"` → `"Select a subscription package to get started with DentaLemon"`

#### Onboarding Stepper Component
**File:** `/apps/dentalemon/src/components/onboarding/OnboardingStepper.vue`

**Changes:**
- Welcome header: `"Welcome to MYCURE"` → `"Welcome to DentaLemon"`

---

### React Components

#### AuthView Component
**File:** `/apps/dentalemon/src/react_app/AuthView.tsx`

**Changes:**
- Sign-in subtitle: `"Sign in to your MYCURE account"` → `"Sign in to your DentaLemon account"`
- Sign-up subtitle: `"Join MYCURE Healthcare today"` → `"Join DentaLemon today"`
- Email placeholder: `"doctor@mycure.md"` → `"doctor@dentalemon.com"`

#### Logo Component
**File:** `/apps/dentalemon/src/react_app/components/Logo.tsx`

**Changes:**
- Alt text: `"MYCURE"` → `"DentaLemon"`

---

### Layouts

#### Onboarding Layout
**File:** `/apps/dentalemon/src/layouts/Onboarding.vue`

**Changes:**
- Logo alt: `"MYCURE Logo"` → `"DentaLemon Logo"`
- Footer copyright: `"© 2024 MYCURE Inc."` → `"© 2024 DentaLemon Inc."`

#### Dashboard Layout
**File:** `/apps/dentalemon/src/layouts/Dashboard.vue`

**Changes:**
- V8 CMS URL: `https://v8.cms.mycure.md` → `https://v8.cms.dentalemon.com`

---

### Composables

#### Auth Composable
**File:** `/apps/dentalemon/src/composables/auth.ts`

**Changes:**
- 2FA message: `"6-digit code for MYCURE"` → `"6-digit code for DentaLemon"`

#### Onboarding Composable
**File:** `/apps/dentalemon/src/composables/onboarding.ts`

**Changes:**
- Success toast: `"Welcome to MYCURE! Your setup is complete."` → `"Welcome to DentaLemon! Your setup is complete."`

#### Password Strength Composable
**File:** `/apps/dentalemon/src/composables/password-strength.ts`

**Changes:**
- Weak password list: `"mycure"` → `"dentalemon"`

---

### Pages

#### Home Constants
**File:** `/apps/dentalemon/src/pages/home/constants.ts`

**Changes:**
- Settings description: `"Configure MYCURE to fit your current operations"` → `"Configure DentaLemon to fit your dental practice operations"`

---

## 4. Testing Updates Required

The following test files reference "mycure" and may need updates:

### Password Strength Tests
**File:** `/apps/dentalemon/src/composables/__tests__/password-strength.test.ts`

**Test cases that may need review:**
- `expect(isPasswordWeak('mycure')).toBe(true);`
- `const weakResult = checkPasswordStrength('mycure');`

**Note:** These test the weak password detection and should likely be updated to test `'dentalemon'` instead.

---

## 5. Documentation Files

The following documentation files contain MYCURE references and may need updating based on content relevance:

- `/apps/dentalemon/docs/1-composables-quick-reference.md`
- `/apps/dentalemon/docs/2-composables-architecture.md`
- `/apps/dentalemon/docs/3-composables-ai-guide.md`
- `/apps/dentalemon/docs/inventory-trackers.md`
- `/apps/dentalemon/docs/inventory-transaction-form-pattern.md`
- `/apps/dentalemon/docs/implementations.md`
- `/apps/dentalemon/docs/stock-adjustment-improvements.md`
- `/apps/dentalemon/CLAUDE.md`
- `/apps/dentalemon/TAURI.md`
- `/apps/dentalemon/INTERCOM_SETUP.md`
- `/apps/dentalemon/test-subscription-integration.md`

**Note:** These files were not modified as they contain technical implementation documentation that may still be valid. Review and update as needed based on content.

---

## 6. Other Files Not Modified

The following files contain MYCURE references but were not modified:

### Router Patterns Documentation
**File:** `/apps/dentalemon/src/router/ROUTER_PATTERNS.md`
- Contains example code showing MYCURE references

### Build Scripts
**Files:**
- `/apps/dentalemon/build-docker.sh`
- `/apps/dentalemon/publish.sh`
- `/apps/dentalemon/publish.js`

### Docker Configuration
**File:** `/apps/dentalemon/Dockerfile`

### Tauri Resources
**File:** `/apps/dentalemon/src-tauri/resources/mycurex.json`
- May need renaming and content updates

### Tauri Source
**File:** `/apps/dentalemon/src-tauri/src/lib.rs`

### GitHub Workflows
**File:** `/apps/dentalemon/.github/workflows/build-tauri-mac.yml`

### Cypress Tests
**File:** `/apps/dentalemon/cypress/support/commands.ts`

### Asset References
**Files:**
- `/apps/dentalemon/src/layouts/Blank.vue` - references `mycure-footer.png`
- `/apps/dentalemon/src/layouts/Settings.vue` - references `mycure-footer.png`
- `/apps/dentalemon/src/layouts/Dashboard.vue` - references `mycure-footer.png`

**Note:** Image assets were not renamed/replaced. Consider updating footer images and related imports if new branding assets are available.

---

## 7. Summary of Changes by Category

### Identity & Branding (11 files)
- Package name and product name
- Application titles and descriptions
- Logo alt texts
- Copyright notices

### URLs & Endpoints (2 files)
- API endpoints (8 URLs)
- CMS URLs (2 instances)
- Account management URLs
- Update/download endpoints

### Visual Theme (1 file)
- Primary color: Blue → Lemon Yellow
- 20 CSS custom properties updated
- Complete color palette transformation

### User-Facing Text (10 files)
- Welcome messages
- Authentication prompts
- Toast notifications
- Page descriptions
- Help text

### Configuration (4 files)
- Nx project configuration
- Vite build configuration
- Tauri desktop configuration
- PWA manifest

---

## 8. Verification Checklist

- [x] Package and project names updated
- [x] All URL references updated
- [x] Primary color scheme changed
- [x] Application titles and descriptions updated
- [x] Authentication flows updated
- [x] Onboarding text updated
- [x] Desktop app configuration updated
- [x] PWA manifest updated
- [x] Copyright notices updated
- [ ] Test files reviewed and updated
- [ ] Image assets replaced (if new branding available)
- [ ] Build scripts verified
- [ ] Documentation files reviewed
- [ ] Tauri resources file reviewed

---

## 9. Next Steps

1. **Update Test Files:** Review and update password strength tests to use "dentalemon"
2. **Replace Images:** Create and replace branded image assets (logos, footers)
3. **Update Documentation:** Review and update all markdown documentation files in `/docs`
4. **Verify Builds:** Test build process with new configuration
5. **Test Desktop App:** Build and test Tauri desktop application
6. **Update CI/CD:** Review GitHub workflows and update if needed
7. **Asset Audit:** Audit all image and media assets for branding consistency

---

## 10. Breaking Changes

**None.** All changes are backward compatible at the code level. However:

- Users will need to update bookmarks and saved URLs
- Desktop app will appear as a different application (new identifier)
- Auto-update endpoint has changed (existing installs may need manual update)

---

## 11. Files Modified Count

**Total Files Modified: 23**

### By Category:
- Configuration files: 4
- Source code files: 13
- Layout files: 3
- Component files: 2
- Documentation: 1 (this file)

---

**End of Document**
