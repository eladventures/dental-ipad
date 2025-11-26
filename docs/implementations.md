# MyMedic Implementation Documentation

This document tracks important implementations and fixes made to the MyMedic application.

## Table of Contents

1. [Patient Account Credit Balance](#patient-account-credit-balance)
2. [Queue System Member ID Support](#queue-system-member-id-support)

---

## Patient Account Credit Balance

**Date**: 2025-01-16  
**Files Modified**: 
- `/apps/mycure/src/pages/billing/AccountDetails.vue`
- `/packages/ui/src/components/billing/reports/patient-account/patient-account-summary/PatientAccountSummary.vue`

### Problem
The Patient Account Details page was showing "Remaining Credits" as $0.00 even for patients who had credit balances in the system.

### Root Cause
The AccountDetails.vue component was not fetching the credit account data. It was only passing hardcoded values (0) for credit-related fields to the PatientAccountSummary component.

### Solution

#### 1. Added Credit Account Fetching
```typescript
// Fetch customer profile and credit account
const { data: customerProfile } = useCustomer(
  computed(() => ({
    identifier: patient.value?.id,
  })),
  { enabled: q => !!q.identifier },
);

const { data: customerCreditAccount } = useCreditAccount(
  computed(() => ({
    customer: customerProfile.value?.id,
  })),
  { enabled: q => !!q.customer },
);
```

#### 2. Updated Account Summary Calculation
```typescript
// Get credit balance from credit account
const remainingCredits = customerCreditAccount.value?.balance || 0;
```

#### 3. Passed Credit Data to Components
The calculated values are now properly passed to the PatientAccountLayout component which forwards them to PatientAccountSummary.

### Key Composables Used
- `useCustomer` - Fetches the billing customer profile for a patient
- `useCreditAccount` - Fetches the credit account details including balance

### Data Flow
1. Patient ID → Customer Profile (via `useCustomer`)
2. Customer ID → Credit Account (via `useCreditAccount`) 
3. Credit Account Balance → Remaining Credits display

### TODO
- `totalAdvances` still needs implementation - requires fetching advance payment records

---

## Queue System Member ID Support

**Date**: 2025-01-16  
**Files Modified**: 
- `/apps/mycure/src/pages/queueing/KioskForm.vue` (analyzed)
- `/apps/mycure/src/composables/queueing.ts` (reverted after analysis)

### Problem
The kiosk queue system has a Member ID input option, but when a member ID is entered, the queue doesn't recognize the patient.

### Root Cause
The `handleEnqueue` function in `queueing.ts` expects either:
1. A patient ID string, or
2. A patient object with fields like name, email, etc.

When KioskForm passes `{ memberId: 'xxx' }`, handleEnqueue doesn't handle this format and tries to process it with `fromRawPerson`, losing the member ID data.

### Investigation Status
**PENDING** - Awaiting confirmation from development team on the preferred approach for handling member IDs.

### Proposed Solutions
1. **Option 1**: Modify KioskForm to lookup patient by member ID before enqueuing
2. **Option 2**: Modify handleEnqueue to handle member ID lookups (attempted but reverted)
3. **Option 3**: Create a new API endpoint specifically for member ID queue enrollment

### GitHub Issue
Created comment on issue #1440 for team discussion.

---

## Additional Notes

### Code Quality Improvements

#### PatientAccountSummary Component Refactoring
Improved readability by creating computed properties for each formatted value instead of inline template expressions:

```typescript
// Before
{{ formatCurrency(remainingCredits ?? 0) }}

// After
const formattedRemainingCredits = computed(() => 
  formatCurrency(props.remainingCredits ?? 0)
);
// Template
{{ formattedRemainingCredits }}
```

Benefits:
- Better readability in templates
- Reusable computed values
- Vue caches computed properties for better performance
- Easier maintenance

### Import Organization
When importing composables, ensure they are grouped logically:
```typescript
// Core Vue imports
import { toRef, computed } from 'vue';

// Component imports
import { Page } from '@lfh/ui/layouts/page';
import { PatientAccountLayout } from '@lfh/ui/components/billing/reports/patient-account/patient-account-layout';

// Composable imports
import { usePatient } from '#/composables/emr';
import { useInvoices, useCustomer, useCreditAccount } from '#/composables/billing';
import { usePatientCentric } from '#/composables/pxcentric';

// Router imports
import { useRouter } from 'vue-router';
```

---

## Future Improvements

1. **Credit Transaction History**: Add a tab or section to show credit transaction history
2. **Advance Payments**: Implement fetching and display of advance payment records
3. **Member ID Support**: Complete implementation once approach is confirmed
4. **Credit Balance Actions**: Add ability to apply credits or add new credits from the account page