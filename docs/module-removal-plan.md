# DentaLemon Module Removal Plan

**Status**: Planning Phase
**Created**: 2025-11-10
**Purpose**: Remove general healthcare modules to create a focused dental practice management system

---

## Executive Summary

The dentalemon app currently contains extensive general healthcare functionality (~60-70% of codebase) that should be removed to create a specialized dental practice management system. This document provides a comprehensive analysis and phased removal plan.

**Key Findings**:
- ✅ **No cross-dependencies** between dentalemon and mycure apps (safe to modify)
- ✅ Both apps independently use `@packages/ui` shared components
- ✅ Clean module separation allows safe removal
- 📊 **~150-200 files** can be removed (~15,000-20,000 LOC)
- ⚠️ **Medium risk**: Diagnostic core functionality needs evaluation for dental X-rays/imaging

---

## Table of Contents

1. [Route Files Analysis](#1-route-files-analysis)
2. [Page Directories Analysis](#2-page-directories-analysis)
3. [Composables Analysis](#3-composables-analysis)
4. [Shared Components from @packages/ui](#4-shared-components-from-packagesui)
5. [Cross-Dependencies](#5-cross-dependencies)
6. [Removal Recommendations](#6-removal-recommendations)
7. [Branding & Configuration](#7-branding--configuration)
8. [Estimated Impact](#8-estimated-impact)
9. [Dependencies & Risks](#9-dependencies--risks)
10. [Recommended Removal Sequence](#10-recommended-removal-sequence)

---

## 1. Route Files Analysis

**Total**: 37 router files in `apps/dentalemon/src/router/`

### A. DENTAL-SPECIFIC (Keep - 2 files)

| File | Purpose | Status |
|------|---------|--------|
| `03.emr.ts` | Contains dental-specific route for `EncounterRecordsDental.vue` | ✅ Keep |
| `settings.05.emr.ts` | Contains dental statuses configuration route | ✅ Keep |

### B. GENERAL HEALTHCARE (Remove - 11 files)

#### Diagnostic/Laboratory Modules
| File | Purpose | Action |
|------|---------|--------|
| `06.ris.ts` | Radiology/Imaging System routes | ❌ Remove |
| `07.lis.ts` | Laboratory Information System routes | ❌ Remove |
| `08.pme.ts` | Pre-employment Medical Examination routes | ❌ Remove |
| `08.procedures.ts` | Medical procedures module | ❌ Remove |
| `settings.06.lis.ts` | Lab settings | ❌ Remove |
| `settings.07.ris.ts` | Imaging settings | ❌ Remove |
| `settings.08.pme.ts` | PME settings | ❌ Remove |

#### Pharmacy & Medicine
| File | Purpose | Action |
|------|---------|--------|
| `11.pharmacy.ts` | Pharmacy management (Dangerous drugs, PWD logsheet, Senior citizen, etc.) | ❌ Remove |

#### Insurance & Philippine-Specific
| File | Purpose | Action |
|------|---------|--------|
| `13.philhealth.ts` | Philippine health insurance (all routes currently commented out) | ❌ Remove |
| `16.insurance.ts` | Insurance/LOA management | ❌ Remove |
| `settings.11.philhealth.ts` | PhilHealth settings | ❌ Remove |
| `settings.02.partners.ts` | Partner organizations (HMOs, Companies, Gov, Dx Centers) | ❌ Remove |

### C. SHARED/CORE FUNCTIONALITY (Careful Evaluation - 24 files)

#### Essential Core (Keep)
- ✅ `00.auth.ts` - Authentication
- ✅ `00.licenses.ts` - License management
- ✅ `00.onboarding.ts` - Onboarding flow
- ✅ `01.home.ts` - Home/dashboard
- ✅ `02.registration.ts` - Patient registration & queueing
- ✅ `04.booking.ts` - Appointment booking
- ✅ `05.billing.ts` - Billing/POS system
- ✅ `10.inventory.ts` - Inventory management
- ✅ `12.hr.ts` - HR/attendance
- ✅ `14.facility.ts` - Facility management
- ✅ `15.queueing.ts` - Queue board displays
- ✅ `17.syncbase.ts` - Sync functionality
- ✅ `99.pinned.ts` - Pinned routes
- ✅ `index.ts` - Router entry point

#### Settings (Core)
- ✅ `settings.01.myaccounts.ts` - User account settings
- ✅ `settings.02.facility.ts` - Facility details
- ✅ `settings.03.booking.ts` - Booking settings
- ✅ `settings.03.emails.ts` - Email configuration
- ✅ `settings.04.registration.ts` - Registration settings
- ✅ `settings.08.services.ts` - Service catalog
- ✅ `settings.09.billing.ts` - Billing configuration
- ✅ `settings.10.inventory.ts` - Inventory settings
- ✅ `settings.12.agreements.ts` - Legal agreements

---

## 2. Page Directories Analysis

**Total**: 24 page module directories in `apps/dentalemon/src/pages/`

### A. DENTAL-SPECIFIC (Keep - 1 directory)

| Directory | Files | Purpose | Status |
|-----------|-------|---------|--------|
| `emr/` | Contains `DentalStatusesSetup.vue`, `EncounterRecordsDental.vue` | Dental-specific EMR views | ✅ Keep |

### B. GENERAL HEALTHCARE (Remove - 7 directories)

#### Diagnostic Services

**`lis/` - Laboratory Information System (16+ files)**
- OrderWorkspace.vue, Orders.vue, Queues.vue, QueueWorkspace.vue
- Displays.vue, Sendouts.vue, SendoutDetails.vue, ReadersFee.vue
- Sections.vue, Tests.vue, Packages.vue, Analyzers.vue
- FormTemplates.vue, PrintingConfiguration.vue, SpecimenIdConfiguration.vue
- SpecimenReportRecipients.vue, OrdersForPrinting.vue
- **Action**: ❌ Remove entire directory

**`ris/` - Radiology/Imaging System (11+ files)**
- OrderWorkspace.vue, Orders.vue, Queues.vue, QueueWorkspace.vue
- Displays.vue, ReadersCensus.vue
- Sections.vue, Tests.vue, Packages.vue
- FormTemplates.vue, PrintingConfiguration.vue, ControlIdConfiguration.vue
- **Action**: ❌ Remove entire directory

**`pme/` - Pre-employment Medical Examination (9 files)**
- OrderWorkspace.vue, Orders.vue, Walkins.vue
- Groups.vue, GroupsDetails.vue, GroupsDetails copy.vue
- FormTemplates.vue, FormTemplateDetail.vue
- MonitoringReport.vue, SummaryReport.vue
- **Action**: ❌ Remove entire directory

**`procedures/` - Medical Procedures (3 files)**
- Displays.vue, Queues.vue, QueueWorkspace.vue
- **Action**: ❌ Remove entire directory

#### Pharmacy

**`pharmacy/` - Pharmacy Management (5 files)**
- SubstituteDispensing.vue
- Prescriptions.vue
- DangerousDrugs.vue
- PwdCitizenLogsheet.vue
- SeniorCitizenLogsheet.vue
- **Action**: ❌ Remove entire directory

#### Insurance

**`philhealth/` - PhilHealth Integration (7 files)**
- EclaimAccreditedDoctors.vue
- EclaimForms.vue
- EclaimHciSetup.vue
- EclaimsReports.vue
- EkonsultaHciSetup.vue
- EkonsultaMembersSetup.vue
- EkonsultaReports.vue
- **Action**: ❌ Remove entire directory

**`insurance/` - Insurance/LOA (1 file)**
- Loas.vue
- **Action**: ❌ Remove entire directory

#### Partners

**`partner/` - Partner Organizations (4 files)**
- PartnerCompanies.vue
- PartnerDxCenters.vue
- PartnerGov.vue
- PartnerHmos.vue
- **Action**: ❌ Remove entire directory

### C. SHARED/CORE FUNCTIONALITY (Keep with modifications - 16 directories)

#### Essential (Keep as-is)
- ✅ `auth/` - Authentication pages
- ✅ `home/` - Dashboard (⚠️ needs branding update in constants.ts)
- ✅ `agreements/` - Legal documents
- ✅ `myaccounts/` - User profile pages
- ✅ `licenses/` - License management
- ✅ `syncbase/` - Sync functionality

#### Core Operations (Keep)
- ✅ `registration/` - Patient registration & queue management (20+ files)
- ✅ `booking/` - Appointment booking
- ✅ `billing/` - Billing/POS system (40+ files)
- ✅ `inventory/` - Inventory management (18+ files)
- ✅ `queueing/` - Queue board displays (7 files)

#### Support Modules (Keep)
- ✅ `facility/` - Facility management
- ✅ `hr/` - HR/attendance
- ✅ `email/` - Email provider configuration
- ✅ `services/` - Service catalog

---

## 3. Composables Analysis

**Total**: 68+ files in `apps/dentalemon/src/composables/`

### A. DENTAL-SPECIFIC (Keep - 1 file)

| File | Functions | Status |
|------|-----------|--------|
| `dental.ts` | `fromRawDentalStatus()`, `useDentalStatus()` | ✅ Keep |

### B. GENERAL HEALTHCARE (Remove - 12 files)

#### Diagnostic Services
| File | Purpose | Action |
|------|---------|--------|
| `diagnostics.pme.ts` | PME-specific diagnostic logic | ❌ Remove |
| `lis.ts` | Laboratory Information System | ❌ Remove |
| `lis.tests.ts` | Lab test management | ❌ Remove |
| `lis.tests.spec.ts` | Lab test specs | ❌ Remove |
| `lis.sections.ts` | Lab sections | ❌ Remove |
| `lis.specimen-label.ts` | Lab specimen labels | ❌ Remove |
| `ris.ts` | Radiology/Imaging System | ❌ Remove |
| `ris.tests.ts` | Imaging test management | ❌ Remove |
| `ris.tests.spec.ts` | Imaging test specs | ❌ Remove |
| `ris.sections.ts` | Imaging sections | ❌ Remove |
| `ris.specimen-label.ts` | Imaging specimen labels | ❌ Remove |

#### Insurance
| File | Purpose | Action |
|------|---------|--------|
| `insurance.contracts.ts` | Insurance contract management | ❌ Remove |

### C. SHARED/CORE (Careful evaluation - 55 files)

#### Diagnostic Core (⚠️ Needs Evaluation)
| File | Purpose | Decision Needed |
|------|---------|----------------|
| `diagnostics.ts` | Core diagnostic functionality | ⚠️ Verify if used for dental X-rays/imaging |
| `diagnostics.orders.ts` | Diagnostic order management | ⚠️ May be needed for dental diagnostics |
| `diagnostics.tests.ts` | Diagnostic test definitions | ⚠️ May be needed for dental diagnostics |
| `diagnostics.order-tests.ts` | Order-test relationships | ⚠️ May be needed for dental diagnostics |

#### EMR/Patient (Keep)
- ✅ `emr.ts` - Core EMR functionality
- ✅ `emr.encounters.ts` - Patient encounters
- ✅ `emr.patients.ts` - Patient management
- ✅ `emr.records.ts` - Medical records
- ✅ `emr.encounter.workspace.ts` - Encounter workspace

#### Billing (Keep)
- ✅ `billing.ts` - Core billing
- ✅ `billing.items.ts` - Billing items
- ✅ `billing.config.ts` - Billing configuration
- ✅ `billing.invoice.workspace.ts` - Invoice workspace
- ✅ `billing.promos.ts` - Promotions
- ✅ `billing.soas.ts` - Statement of accounts
- ✅ `billing.soa-transactions.ts` - SOA transactions

#### Inventory (Keep)
- ✅ `inventory.ts` - Core inventory
- ✅ `inventory.products.ts` - Product management
- ✅ `inventory.stocks.ts` - Stock management
- ✅ `inventory.warehouses.ts` - Warehouse management
- ✅ `inventory.suppliers.ts` - Supplier management
- ✅ `inventory.transactions.ts` - Inventory transactions
- ✅ `inventory.trackers.ts` - Stock trackers
- ✅ `inventory.stock-configurations.ts` - Stock configs

#### Core Infrastructure (Keep)
- ✅ `auth.ts`, `app.ts`, `query.ts`, `utils.ts`
- ✅ `bookings.ts`, `queueing.ts`, `registration.ts`
- ✅ `facility.ts`, `facility.members.ts`
- ✅ `services.ts`, `counters.ts`
- ✅ `person.ts`, `organizations.ts`
- ✅ `subscription.ts`, `subscription.packages.ts`
- ✅ `printing.ts`, `email.ts`
- ✅ `forms.ts`, `fixtures.ts`
- ✅ `icd.ts`, `actioncodes.ts`
- ✅ `analytics.ts`, `assets.ts`
- ✅ `attendance.ts`, `hris.ts`
- ✅ `licenses.ts`, `myaccounts.ts`
- ✅ `onboarding.ts`, `pxcentric.ts`
- ✅ `syncbase.ts`, `telehealth.ts`
- ✅ `password-strength.ts`

---

## 4. Shared Components from @packages/ui

**Critical Finding**: Both dentalemon and mycure use components from `@packages/ui` independently. **DO NOT remove anything from @packages/ui** as it would break mycure.

### Dental-Specific Components (In UI package, used by dentalemon)

Located in `/packages/ui/src/components/emr/`:

#### Dental Directory
- ✅ `dental/CustomDentalStatusCreateForm.vue`
- ✅ `dental/CustomDentalStatusEditForm.vue`
- ✅ `dental/*.stories.ts` - Storybook files

#### Dental Records
- ✅ `records/dental-note/DentalNoteForm.vue`
- ✅ `records/dental-note/DentalNotePreview.vue`
- ✅ `records/dental-history/DentalHistoryForm.vue`
- ✅ `records/dental-history/DentalHistoryPreview.vue`

#### Dental Views
- ✅ `encounter/EncounterDentalView.vue`

### General Healthcare Components (In UI package, used by mycure)

**DO NOT REMOVE** - These are used by apps/mycure:

Located in `/packages/ui/src/components/`:
- `diagnostic/` - Diagnostic test components
- `pme/` - PME-specific components
- `pharmacy/` - Pharmacy components
- `philhealth/` - PhilHealth integration
- `procedures/` - Medical procedures
- `insurance/` - Insurance components

### Core Components (Used by both apps)

**KEEP** - Shared infrastructure:
- `billing/` - Billing components
- `booking/` - Appointment booking
- `emr/patient/`, `emr/encounter/`, `emr/records/` - Core EMR
- `inventory/` - Inventory management
- `queueing/`, `registration/` - Queue management
- `form/`, `data/`, `ui/` - Form and UI primitives
- `print/` - Print templates
- `organization/`, `person/` - Organization/person management

---

## 5. Cross-Dependencies

### Critical Safety Check ✅

**Dentalemon → MyCure Dependencies:**
- ✅ **NONE FOUND** - Dentalemon does not import from mycure

**MyCure → Dentalemon Dependencies:**
- ✅ **NONE FOUND** - MyCure does not import from dentalemon

**Both Apps → @packages/ui:**
- ⚠️ **EXTENSIVE** - Both apps heavily use shared components from `@packages/ui`
- Dental-specific components in UI package ARE used by dentalemon
- General healthcare components in UI package are primarily for mycure
- **Action**: Only modify dentalemon app files, never touch @packages/ui

### Import Pattern Analysis

Both apps use this import pattern:
```typescript
import { Component } from '@lfh/ui/components/...'
import { composable } from '@lfh/sdk/...'
```

**Conclusion**: Safe to modify dentalemon app files without affecting mycure.

---

## 6. Removal Recommendations

### Phase 1: Safe to Remove (High Confidence)

#### Router Files (11 files)
```
apps/dentalemon/src/router/
├── 06.ris.ts
├── 07.lis.ts
├── 08.pme.ts
├── 08.procedures.ts
├── 11.pharmacy.ts
├── 13.philhealth.ts
├── 16.insurance.ts
├── settings.06.lis.ts
├── settings.07.ris.ts
├── settings.08.pme.ts
├── settings.11.philhealth.ts
└── settings.02.partners.ts
```

#### Page Directories (9 directories, ~100+ files)
```
apps/dentalemon/src/pages/
├── lis/              (16+ files)
├── ris/              (11+ files)
├── pme/              (9 files)
├── procedures/       (3 files)
├── pharmacy/         (5 files)
├── philhealth/       (7 files)
├── insurance/        (1 file)
└── partner/          (4 files)
```

#### Composables (12 files)
```
apps/dentalemon/src/composables/
├── diagnostics.pme.ts
├── lis.ts
├── lis.tests.ts
├── lis.tests.spec.ts
├── lis.sections.ts
├── lis.specimen-label.ts
├── ris.ts
├── ris.tests.ts
├── ris.tests.spec.ts
├── ris.sections.ts
├── ris.specimen-label.ts
└── insurance.contracts.ts
```

### Phase 2: Evaluate Carefully (Medium Confidence)

#### Diagnostic Core - Decision Needed

**Files to Evaluate:**
```
apps/dentalemon/src/composables/
├── diagnostics.ts
├── diagnostics.orders.ts
├── diagnostics.tests.ts
└── diagnostics.order-tests.ts
```

**Questions to Answer:**
1. Does dentalemon need to order/manage dental X-rays or other dental diagnostics?
2. Are dental imaging results stored as "diagnostic orders"?
3. Is there a dental imaging workflow (e.g., panoramic X-rays, bite-wings)?

**Recommendation:**
- If YES to any above: **Keep** these files and adapt for dental-only diagnostics
- If NO: **Remove** these files along with diagnostic routes

#### Role-Based Access Control

**File to Modify:**
```
apps/dentalemon/src/pages/home/constants.ts
```

**Non-Dental Roles to Remove:**
- Laboratory: `lab_tech`, `lab_qc`, `lab_head`, `med_tech`, `doctor_pathologist`
- Imaging: `imaging_tech`, `imaging_qc`, `imaging_head`, `radiologic_tech`, `ultrasound_tech`
- Radiology: `doctor_radiologist`, `doctor_sonologist`, `doctor_cardiologist`
- PME: `doctor_pme`, `pme_head`, `pme_staff`
- Pharmacy: (need to identify specific role names)

**Dental Roles to Keep:**
- `dentist`
- `dental_frontdesk`
- `dental_custodian`
- Plus generic roles: `admin`, `owner`, `manager`, etc.

### Phase 3: UI Package (No Action Required)

**DO NOT TOUCH** - These files are in @packages/ui and shared with mycure:
- General healthcare components remain in UI package
- Dentalemon simply won't import them
- MyCure continues to use them

---

## 7. Branding & Configuration

### Files Requiring Branding Updates

#### Home Constants
**File**: `apps/dentalemon/src/pages/home/constants.ts`

**Line 168**: Current text
```typescript
"Configure DentaLemon to fit your dental practice operations"
```

**Changes Needed:**
- Review all role definitions and remove non-dental roles
- Update welcome messages and onboarding content
- Verify feature descriptions are dental-focused

### Dental-Specific Roles (Keep)
```typescript
const DENTAL_ROLES = [
  'dentist',
  'dental_frontdesk',
  'dental_custodian',
  // Generic roles
  'admin',
  'owner',
  'manager',
  'frontdesk',
  'cashier',
  // etc.
]
```

### Non-Dental Roles (Remove)
```typescript
const REMOVE_THESE_ROLES = [
  // Laboratory
  'lab_tech', 'lab_qc', 'lab_head', 'med_tech', 'doctor_pathologist',

  // Imaging/Radiology
  'imaging_tech', 'imaging_qc', 'imaging_head',
  'radiologic_tech', 'ultrasound_tech',
  'doctor_radiologist', 'doctor_sonologist', 'doctor_cardiologist',

  // PME
  'doctor_pme', 'pme_head', 'pme_staff',

  // Pharmacy (identify and add)
  // ...
]
```

---

## 8. Estimated Impact

### Files to Remove
| Category | Count | Estimate |
|----------|-------|----------|
| Router files | 11 | Exact |
| Page components | 80-100 | From 9 directories |
| Composables | 12 | Exact (+ maybe 4 diagnostic core) |
| Settings pages | 20-30 | Settings subdirectories |
| **Total** | **~150-200 files** | **Approximate** |

### Lines of Code
- **Estimated**: 15,000-20,000 LOC removed
- **Based on**: Typical Vue.js file sizes (100-200 LOC per component)

### Files to Modify
| File | Changes | Complexity |
|------|---------|------------|
| `pages/home/constants.ts` | Remove non-dental roles | Low |
| `router/index.ts` | Remove imported route modules | Low |
| Navigation configs | Remove menu items for deleted modules | Low-Medium |
| **Total** | **~10-20 files** | **Low-Medium** |

### Package Dependencies to Review

**After removal, check for unused dependencies:**
```bash
# Check which packages are no longer imported
npx depcheck apps/dentalemon

# Look specifically for:
# - PhilHealth packages
# - Diagnostic-specific dependencies
# - Pharmacy-related packages
```

---

## 9. Dependencies & Risks

### Risk Assessment Matrix

| Risk Level | Area | Details | Mitigation |
|------------|------|---------|------------|
| 🟢 **Low** | LIS, RIS, PME, Procedures | Well-isolated modules | None needed |
| 🟢 **Low** | Pharmacy, Insurance, Partners | Clean separation in router files | None needed |
| 🟢 **Low** | Cross-app dependencies | No imports between dentalemon/mycure | None needed |
| 🟡 **Medium** | Diagnostic core | May be used for dental X-rays | Evaluate before removing |
| 🟡 **Medium** | Role-based access | Extensive filtering needed | Comprehensive testing |
| 🟡 **Medium** | Shared UI components | Must not break mycure | Only modify dentalemon files |
| 🔴 **High** | @packages/ui dental components | Required by dentalemon | **DO NOT REMOVE** |
| 🔴 **High** | Core EMR functionality | Used by dental records | **DO NOT MODIFY** |
| 🔴 **High** | Billing/Inventory | Likely needed for dental supplies/services | **DO NOT REMOVE** |

### Testing Requirements by Risk Level

#### High Risk Areas (Thorough Testing)
- ✅ Dental chart and status management
- ✅ Patient encounter workflow
- ✅ Billing for dental procedures
- ✅ Inventory for dental supplies
- ✅ Role-based access for dental staff

#### Medium Risk Areas (Standard Testing)
- ✅ Navigation and routing
- ✅ Diagnostic ordering (if kept)
- ✅ Home dashboard and role filtering
- ✅ Settings configurations

#### Low Risk Areas (Smoke Testing)
- ✅ Removed modules don't appear in UI
- ✅ No broken imports or console errors
- ✅ Build completes successfully

---

## 10. Recommended Removal Sequence

### Pre-Flight Checklist

```bash
# 1. Create backup branch
git checkout -b feature/remove-non-dental-modules

# 2. Ensure clean working directory
git status

# 3. Verify current build works
nx build dentalemon

# 4. Run current test suite
nx test dentalemon
nx e2e dentalemon-e2e
```

### Phase 1: Isolated Modules (Low Risk)

**Goal**: Remove clearly non-dental modules with no dependencies

#### Step 1.1: Remove Pharmacy Module
```bash
# Remove files
rm -rf apps/dentalemon/src/pages/pharmacy
rm apps/dentalemon/src/router/11.pharmacy.ts

# Update router index
# Edit: apps/dentalemon/src/router/index.ts
# Remove: import from './11.pharmacy'
```

#### Step 1.2: Remove PhilHealth Module
```bash
# Remove files
rm -rf apps/dentalemon/src/pages/philhealth
rm apps/dentalemon/src/router/13.philhealth.ts
rm apps/dentalemon/src/router/settings.11.philhealth.ts

# Update router index
```

#### Step 1.3: Remove Partner Module
```bash
# Remove files
rm -rf apps/dentalemon/src/pages/partner
rm apps/dentalemon/src/router/settings.02.partners.ts

# Update router index
```

#### Step 1.4: Remove Insurance Module
```bash
# Remove files
rm -rf apps/dentalemon/src/pages/insurance
rm apps/dentalemon/src/router/16.insurance.ts
rm apps/dentalemon/src/composables/insurance.contracts.ts

# Update router index
```

**Verification:**
```bash
# Build should complete
nx build dentalemon

# Check for errors
nx lint dentalemon

# Type check
nx run dentalemon:type-check
```

### Phase 2: Diagnostic Services (Medium Risk)

**Goal**: Remove LIS, RIS, PME, and Procedures modules

#### Step 2.1: Remove LIS Module
```bash
# Remove pages
rm -rf apps/dentalemon/src/pages/lis

# Remove routes
rm apps/dentalemon/src/router/07.lis.ts
rm apps/dentalemon/src/router/settings.06.lis.ts

# Remove composables
rm apps/dentalemon/src/composables/lis.ts
rm apps/dentalemon/src/composables/lis.tests.ts
rm apps/dentalemon/src/composables/lis.tests.spec.ts
rm apps/dentalemon/src/composables/lis.sections.ts
rm apps/dentalemon/src/composables/lis.specimen-label.ts

# Update router index
```

#### Step 2.2: Remove RIS Module
```bash
# Remove pages
rm -rf apps/dentalemon/src/pages/ris

# Remove routes
rm apps/dentalemon/src/router/06.ris.ts
rm apps/dentalemon/src/router/settings.07.ris.ts

# Remove composables
rm apps/dentalemon/src/composables/ris.ts
rm apps/dentalemon/src/composables/ris.tests.ts
rm apps/dentalemon/src/composables/ris.tests.spec.ts
rm apps/dentalemon/src/composables/ris.sections.ts
rm apps/dentalemon/src/composables/ris.specimen-label.ts

# Update router index
```

#### Step 2.3: Remove PME Module
```bash
# Remove pages
rm -rf apps/dentalemon/src/pages/pme

# Remove routes
rm apps/dentalemon/src/router/08.pme.ts
rm apps/dentalemon/src/router/settings.08.pme.ts

# Remove composables
rm apps/dentalemon/src/composables/diagnostics.pme.ts

# Update router index
```

#### Step 2.4: Remove Procedures Module
```bash
# Remove pages
rm -rf apps/dentalemon/src/pages/procedures

# Remove routes
rm apps/dentalemon/src/router/08.procedures.ts

# Update router index
```

**Verification:**
```bash
# Full build and test
nx build dentalemon
nx test dentalemon
nx lint dentalemon

# Check for orphaned imports
# Search for: lis, ris, pme, procedures imports
```

### Phase 3: Cleanup & Configuration (Low-Medium Risk)

**Goal**: Update configurations and remove non-dental references

#### Step 3.1: Update Home Constants
```typescript
// File: apps/dentalemon/src/pages/home/constants.ts

// Remove non-dental roles from role definitions
// Update welcome messages
// Verify feature descriptions are dental-focused
```

#### Step 3.2: Update Navigation
```typescript
// Check and update any navigation menus that might reference removed modules
// Look for sidebar navigation, top navigation, etc.
```

#### Step 3.3: Remove Unused Dependencies
```bash
# Check for unused packages
npx depcheck apps/dentalemon

# Remove unused packages from package.json
# Only if they're truly unused and not shared dependencies
```

#### Step 3.4: Update Documentation
```bash
# Update README if exists
# Update any developer documentation
# Update deployment docs if necessary
```

**Verification:**
```bash
# Final build
nx build dentalemon

# Full test suite
nx test dentalemon
nx e2e dentalemon-e2e

# Type checking
nx run dentalemon:type-check

# Linting
nx lint dentalemon
```

### Phase 4: Comprehensive Testing

**Goal**: Ensure all dental-specific features work correctly

#### Test Scenarios

**1. Patient Registration → Encounter → Billing Flow**
```
✅ Register new dental patient
✅ Create dental encounter
✅ Access dental chart
✅ Add dental notes/history
✅ Complete encounter
✅ Create invoice for dental procedures
✅ Process payment
```

**2. Dental Chart Functionality**
```
✅ View dental status chart
✅ Update tooth status
✅ Add dental notes
✅ View dental history
✅ Print dental records
```

**3. Role-Based Access (Dental Roles)**
```
✅ Login as dentist
✅ Login as dental_frontdesk
✅ Login as dental_custodian
✅ Verify appropriate access levels
✅ Verify removed modules are not accessible
```

**4. Core Features**
```
✅ Appointment booking works
✅ Queue management works
✅ Inventory management works
✅ Billing/invoicing works
✅ Patient search works
✅ Reporting features work
```

**5. Navigation & UI**
```
✅ No broken links
✅ No 404 errors
✅ Removed modules don't appear in menus
✅ No console errors
✅ Settings pages load correctly
```

### Phase 5: Optimization & Cleanup

**Goal**: Remove any remaining artifacts and optimize

#### Step 5.1: Search for Remaining References
```bash
# Search for references to removed modules
rg "lis\." apps/dentalemon/src
rg "ris\." apps/dentalemon/src
rg "pme\." apps/dentalemon/src
rg "pharmacy" apps/dentalemon/src
rg "philhealth" apps/dentalemon/src
rg "insurance" apps/dentalemon/src
```

#### Step 5.2: Clean Build Artifacts
```bash
# Clean build caches
nx reset

# Clean dentalemon specifically
rm -rf apps/dentalemon/dist
rm -rf apps/dentalemon/node_modules/.vite
```

#### Step 5.3: Bundle Size Analysis
```bash
# Check if bundle size decreased
nx build dentalemon --analyze

# Compare before/after
# Expected reduction: ~30-40% of original size
```

#### Step 5.4: Update Project Documentation
```markdown
# Update docs/README.md or similar
- Document removed modules
- Update feature list
- Update setup instructions if needed
```

---

## Decision Points for User

### 1. Diagnostic Core Functionality

**Question**: Does DentaLemon need diagnostic ordering capabilities for dental X-rays/imaging?

**If YES** (Keep diagnostic core):
- ✅ Keep: `diagnostics.ts`, `diagnostics.orders.ts`, `diagnostics.tests.ts`, `diagnostics.order-tests.ts`
- ⚠️ May need to adapt for dental-specific workflows
- Configure dental imaging test types only

**If NO** (Remove diagnostic core):
- ❌ Remove all diagnostic composables
- ❌ Remove any diagnostic-related pages
- Dental records will be text/form-based only

**Recommendation**: Evaluate your dental practice workflow. If panoramic X-rays, bite-wings, or other dental imaging is tracked in the system, keep the diagnostic core.

### 2. Inventory Module Scope

**Question**: What inventory should DentaLemon track?

**Typical Dental Inventory**:
- Dental supplies (composites, amalgams, etc.)
- Dental equipment and instruments
- Office supplies
- Cleaning/sterilization materials

**Current Status**: ✅ Inventory module is kept
**Decision Needed**: None (keep as-is)

### 3. Billing Module Scope

**Question**: What billing features does DentaLemon need?

**Typical Dental Billing**:
- Procedure-based billing (cleanings, fillings, crowns, etc.)
- Insurance claims (dental insurance)
- Payment plans
- Package deals (e.g., braces packages)

**Current Status**: ✅ Billing module is kept
**Decision Needed**: Review if all billing features are needed or if some can be simplified

### 4. Role-Based Access Control

**Question**: What user roles should DentaLemon support?

**Recommended Dental Roles**:
- `dentist` - Licensed dentist
- `dental_hygienist` - Dental hygienist (if not already exists)
- `dental_assistant` - Dental assistant
- `dental_frontdesk` - Front desk/reception
- `dental_manager` - Practice manager
- `admin` - System administrator

**Current Dental Roles Found**:
- `dentist`
- `dental_frontdesk`
- `dental_custodian`

**Decision Needed**:
- Add `dental_hygienist` and `dental_assistant` roles?
- Keep `dental_custodian` or rename?

---

## Success Criteria

### Build & Test
- ✅ `nx build dentalemon` completes without errors
- ✅ `nx test dentalemon` passes all tests
- ✅ `nx e2e dentalemon-e2e` passes E2E tests
- ✅ `nx lint dentalemon` shows no errors
- ✅ `nx run dentalemon:type-check` passes

### Functionality
- ✅ All dental-specific features work (chart, notes, history)
- ✅ Patient registration → encounter → billing flow works
- ✅ Appointment booking works
- ✅ Queue management works
- ✅ Inventory management works
- ✅ Role-based access works for dental roles

### User Interface
- ✅ No broken links or 404 errors
- ✅ Removed modules don't appear in navigation
- ✅ No console errors
- ✅ All settings pages load correctly
- ✅ Branding is consistent (DentaLemon)

### Code Quality
- ✅ No orphaned imports
- ✅ No unused dependencies
- ✅ No references to removed modules
- ✅ Bundle size reduced by ~30-40%

---

## Rollback Plan

If issues arise during removal:

### Immediate Rollback
```bash
# Discard all changes
git checkout main
git branch -D feature/remove-non-dental-modules
```

### Partial Rollback
```bash
# Restore specific files/directories
git checkout main -- apps/dentalemon/src/pages/lis
git checkout main -- apps/dentalemon/src/router/07.lis.ts
git checkout main -- apps/dentalemon/src/composables/lis.ts
```

### Phase-by-Phase Rollback
```bash
# Each phase should be a separate commit
git log --oneline
git revert <commit-hash>
```

---

## Timeline Estimate

| Phase | Effort | Duration |
|-------|--------|----------|
| Phase 1: Isolated Modules | Low | 1-2 hours |
| Phase 2: Diagnostic Services | Medium | 2-4 hours |
| Phase 3: Cleanup & Configuration | Low-Medium | 1-2 hours |
| Phase 4: Comprehensive Testing | Medium-High | 4-8 hours |
| Phase 5: Optimization | Low | 1-2 hours |
| **Total** | **Medium** | **1-2 days** |

*Estimate assumes familiarity with codebase and includes testing time*

---

## Notes & Considerations

### 1. MyCure App Safety
- ✅ Verified: No cross-dependencies between dentalemon and mycure
- ✅ Safe to modify: dentalemon app files only
- ⚠️ Never modify: @packages/ui components (shared library)

### 2. Shared UI Components
- Dental components in @packages/ui will remain
- General healthcare components will remain (for mycure)
- DentaLemon simply won't import non-dental components

### 3. Future Considerations
- If dental imaging is needed later, diagnostic core can be re-added
- Keep this document for reference if features need to be restored
- Consider creating a "dental-only" branch as backup

### 4. Alternative Approach
Instead of removing files, could:
- Hide routes/navigation for non-dental modules
- Disable modules via configuration
- Keep code but make inaccessible

**Pros**: Easier to restore, less risky
**Cons**: Larger bundle size, more complexity

**Recommendation**: Proceed with removal as planned (cleaner solution)

---

## Appendix A: File Count Summary

```
REMOVE (Total: ~150-200 files)
├── Router files: 11
├── Page directories: 9 (~100+ component files)
│   ├── lis/: 16+ files
│   ├── ris/: 11+ files
│   ├── pme/: 9 files
│   ├── procedures/: 3 files
│   ├── pharmacy/: 5 files
│   ├── philhealth/: 7 files
│   ├── insurance/: 1 file
│   └── partner/: 4 files
├── Composables: 12 files
└── Settings pages: ~20-30 files

KEEP (Dental + Core)
├── Router files: 24
├── Page directories: 16
├── Composables: 55+
└── Components: All (in dentalemon/src/components/)

MODIFY (Configuration)
├── home/constants.ts: Role filtering
├── router/index.ts: Remove imports
└── Navigation configs: Remove menu items
```

---

## Appendix B: Command Reference

### Build & Test Commands
```bash
# Build
nx build dentalemon

# Test
nx test dentalemon
nx test dentalemon --watch
nx e2e dentalemon-e2e

# Type checking
nx run dentalemon:type-check

# Linting
nx lint dentalemon
nx lint dentalemon --fix

# Development
nx serve dentalemon
```

### Code Search Commands
```bash
# Find references to removed modules
rg "lis\." apps/dentalemon/src
rg "ris\." apps/dentalemon/src
rg "pme\." apps/dentalemon/src
rg "pharmacy" apps/dentalemon/src
rg "philhealth" apps/dentalemon/src

# Find unused imports
rg "^import.*from.*lis" apps/dentalemon/src
rg "^import.*from.*ris" apps/dentalemon/src

# Check for broken imports
nx build dentalemon 2>&1 | grep "Cannot find module"
```

### Cleanup Commands
```bash
# Check for unused dependencies
npx depcheck apps/dentalemon

# Clean build artifacts
nx reset
rm -rf apps/dentalemon/dist

# Bundle analysis
nx build dentalemon --analyze
```

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-11-10 | Claude | Initial analysis and removal plan |

---

## Next Steps

1. **Review this document** with the team
2. **Answer decision points** (diagnostic core, roles, etc.)
3. **Create feature branch**: `feature/remove-non-dental-modules`
4. **Execute Phase 1** (isolated modules removal)
5. **Test and verify** after each phase
6. **Update documentation** as needed
7. **Merge to main** when complete

---

*End of Document*
