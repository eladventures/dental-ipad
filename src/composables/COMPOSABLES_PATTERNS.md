# Composables Patterns Guide

## Overview
This document describes the composable patterns used in the MyCure application and serves as a guide for creating new composables. Composables follow Vue 3's Composition API patterns and are organized by healthcare domain, providing reusable business logic and data fetching capabilities.

## Current Implementation

### Architecture Overview
Composables serve as the business logic layer, bridging between:
- **UI Components**: Consume composables for data and operations
- **SDK Layer**: Composables use `@lfh/sdk` for API communication
- **UI Library**: Import UI utilities from `@lfh/ui`
- **State Management**: Handle reactive state and caching

### File Organization
Composables are organized by domain with sub-modules for complex features:
```
src/composables/
├── auth.ts                     # Authentication logic
├── billing.ts                  # Main billing module
├── billing.config.ts           # Billing configuration
├── billing.invoice.workspace.ts # Invoice workspace logic
├── billing.promos.ts           # Promotional features
├── emr.ts                      # Main EMR module
├── emr.encounters.ts           # Encounter management
├── emr.patients.ts             # Patient management
├── emr.records.ts              # Medical records
├── inventory.ts                # Main inventory module
├── inventory.products.ts       # Product management
├── query.ts                    # Generic query utilities
├── utils.ts                    # Utility functions
└── ...
```

## Naming Conventions

### File Naming
- **Main module**: `{domain}.ts` (e.g., `billing.ts`, `emr.ts`)
- **Sub-modules**: `{domain}.{feature}.ts` (e.g., `billing.invoices.ts`)
- **Complex features**: `{domain}.{feature}.{subfeature}.ts` (e.g., `billing.invoice.workspace.ts`)

### Function Naming
- **Composables**: Always prefix with `use` (e.g., `usePatient`, `useInvoices`)
- **Transformers**: Prefix with `fromRaw` (e.g., `fromRawInvoice`, `fromRawPatient`)
- **Utilities**: Descriptive names (e.g., `toDateIso8601`, `calculateTotal`)

## Core Patterns

### 1. Basic Composable Pattern
```typescript
import { ref, computed } from 'vue';
import { useSdk } from '@lfh/sdk/core';

export function useFeatureName(initialData?: any) {
  // SDK instance
  const sdk = useSdk();
  
  // Reactive state
  const data = ref(initialData);
  const loading = ref(false);
  const error = ref(null);
  
  // Computed properties
  const derivedValue = computed(() => {
    return data.value?.someProperty;
  });
  
  // Methods
  const fetchData = async (params?: any) => {
    loading.value = true;
    error.value = null;
    try {
      const result = await sdk.service('feature').find(params);
      data.value = result;
    } catch (err) {
      error.value = err;
    } finally {
      loading.value = false;
    }
  };
  
  // Return public API
  return {
    data,
    loading,
    error,
    derivedValue,
    fetchData,
  };
}
```

### 2. Query Composable Pattern
```typescript
import type { MaybeRef } from 'vue';
import { useServiceItem, useServiceItems } from '#/composables/query';

export function useInvoices(filter?: MaybeRef<any>, opts?: any) {
  return useServiceItems('billing-invoices', filter, {
    ...opts,
    select: data => data?.map(fromRawInvoice),
  });
}

export function useInvoice(id: MaybeRef<string>, opts?: any) {
  return useServiceItem('billing-invoices', id, {
    ...opts,
    select: fromRawInvoice,
  });
}
```

### 3. Data Transformation Pattern
```typescript
import { fromRawData } from '#/composables/utils';

export function fromRawInvoice(data: any) {
  return fromRawData(
    [
      ['id'],
      ['description', 'name'],  // Map 'description' to 'name'
      ['quantity'],
      ['unitPrice', 'price'],
      ['summary.amountTotal', 'total'],  // Nested property access
      ['summary.amountTax', 'tax'],
      [
        'discounts',
        undefined,
        v => v?.map(d => ({  // Transform function
          code: d.code,
          name: d.name,
          rate: d.percentage ?? d.amount,
          type: typeof d.percentage === 'number' ? 'percentage' : 'amount',
        })),
      ],
      [
        'ref',
        undefined,
        v => (v?.type === 'inventory-variant' ? fromRawProduct(v) : fromRawService(v)),
      ],
    ],
    data,
  );
}
```

### 4. Configuration Composable Pattern
```typescript
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';

export function useConfig(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  
  const { select: selectFn, parseUpdate: parseUpdateFn } = opts;
  
  opts.select = data =>
    selectFn({
      showOwnRecords: data?.configEMR?.showOwnRecords,
    });
    
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    return {
      configEMR: {
        showOwnRecords: data?.showOwnRecords,
      },
    };
  };

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  
  return useServiceItem('organizations', activeOrgId, opts);
}
```

## Step-by-Step Guide: Creating a New Composable

### 1. Determine Domain and Location
```bash
# For a new domain
touch src/composables/pharmacy.ts

# For a sub-feature of existing domain
touch src/composables/pharmacy.prescriptions.ts
```

### 2. Import Dependencies
```typescript
// Standard Vue imports
import { ref, computed, watch } from 'vue';
import type { MaybeRef, Ref } from 'vue';

// SDK imports
import { useSdk } from '@lfh/sdk/core';
import { useActiveOrganization } from '@lfh/sdk/organizations';

// UI imports (if needed)
import { toast } from '@lfh/ui/components/data/toast';

// Internal imports
import { useServiceItems, useServiceItem } from '#/composables/query';
import { fromRawData } from '#/composables/utils';
```

### 3. Create the Composable Function
```typescript
export function usePrescriptions(
  filter?: MaybeRef<any>,
  opts?: any
) {
  // Use query composable for list operations
  return useServiceItems('prescriptions', filter, {
    ...opts,
    select: data => data?.map(fromRawPrescription),
  });
}

export function usePrescription(
  id: MaybeRef<string | undefined>,
  opts?: any
) {
  // Use query composable for single item
  return useServiceItem('prescriptions', id, {
    ...opts,
    select: fromRawPrescription,
  });
}
```

### 4. Create Data Transformers
```typescript
export function fromRawPrescription(data: any) {
  return fromRawData(
    [
      ['id'],
      ['patientId'],
      ['doctorId'],
      ['medications', undefined, v => v?.map(fromRawMedication)],
      ['instructions'],
      ['validUntil', 'expiryDate', v => toDateIso8601(v)],
      ['createdAt', undefined, v => toDateIso8601(v)],
    ],
    data,
  );
}
```

### 5. Add Complex Operations
```typescript
export function usePrescriptionWorkspace() {
  const sdk = useSdk();
  const prescription = ref(null);
  const medications = ref([]);
  const loading = ref(false);
  
  const addMedication = (medication: any) => {
    medications.value.push({
      ...medication,
      id: generateId(),
    });
  };
  
  const removeMedication = (id: string) => {
    const index = medications.value.findIndex(m => m.id === id);
    if (index > -1) {
      medications.value.splice(index, 1);
    }
  };
  
  const savePrescription = async () => {
    loading.value = true;
    try {
      const data = {
        ...prescription.value,
        medications: medications.value,
      };
      const result = await sdk.service('prescriptions').create(data);
      prescription.value = fromRawPrescription(result);
      toast.success('Prescription saved successfully');
      return result;
    } catch (error) {
      toast.error(`Failed to save prescription: ${error.message}`);
      throw error;
    } finally {
      loading.value = false;
    }
  };
  
  return {
    prescription,
    medications,
    loading,
    addMedication,
    removeMedication,
    savePrescription,
  };
}
```

### 6. Export from Main Module
```typescript
// In pharmacy.ts
export * from './pharmacy.prescriptions';
export * from './pharmacy.medications';

// Main module exports
export function usePharmacyConfig() {
  // Main pharmacy configuration
}
```

## Common Patterns

### 1. Service Query Pattern
Used for CRUD operations with API services:
```typescript
import { useServiceItems, useServiceItem } from '#/composables/query';

// List query
export function useItems(filter?, opts?) {
  return useServiceItems('service-name', filter, opts);
}

// Single item query
export function useItem(id, opts?) {
  return useServiceItem('service-name', id, opts);
}
```

### 2. Active Organization Pattern
Many composables need organization context:
```typescript
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';

export function useOrgFeature() {
  const activeOrg = useActiveOrganization();
  const orgId = computed(() => activeOrg.value?.id);
  
  return useServiceItems('features', 
    computed(() => ({ organizationId: orgId.value }))
  );
}
```

### 3. Error Handling Pattern
```typescript
import { toast } from '@lfh/ui/components/data/toast';

export function useFeatureWithErrors() {
  const handleOperation = async () => {
    try {
      // Operation logic
      toast.success('Operation successful');
    } catch (error) {
      console.error('Operation failed:', error);
      toast.error(`Operation failed: ${error.message}`);
      throw error; // Re-throw for component handling
    }
  };
  
  return { handleOperation };
}
```

### 4. Workspace Pattern
For complex multi-step workflows:
```typescript
export function useFeatureWorkspace() {
  // Multiple related states
  const mainEntity = ref(null);
  const relatedItems = ref([]);
  const configuration = ref({});
  
  // Step tracking
  const currentStep = ref(1);
  const isValid = computed(() => {
    // Validation logic
  });
  
  // Operations
  const nextStep = () => { currentStep.value++; };
  const previousStep = () => { currentStep.value--; };
  const save = async () => { /* ... */ };
  
  return {
    mainEntity,
    relatedItems,
    configuration,
    currentStep,
    isValid,
    nextStep,
    previousStep,
    save,
  };
}
```

## Integration Points

### 1. SDK Integration
```typescript
import { useSdk } from '@lfh/sdk/core';
import { useCurrentUser } from '@lfh/sdk/auth';
import { useActiveOrganization } from '@lfh/sdk/organizations';
```

### 2. UI Library Integration
```typescript
import { toast } from '@lfh/ui/components/data/toast';
import { prompt } from '@lfh/ui/components/data/alert';
```

### 3. Internal Composables
```typescript
import { useServiceItems, useServiceItem } from '#/composables/query';
import { fromRawData, toDateIso8601 } from '#/composables/utils';
import { fromRawPerson } from '#/composables/person';
```

## Do's and Don'ts

### Do's ✅
- Always use `use` prefix for composables
- Return reactive refs from composables
- Use `fromRaw` prefix for transformers
- Handle errors with try/catch
- Provide loading states
- Use TypeScript types
- Leverage query composables for API calls
- Export sub-modules from main module
- Document complex logic

### Don'ts ❌
- Don't mutate props directly
- Don't use composables outside setup()
- Don't create side effects in computed properties
- Don't forget error handling
- Don't mix UI logic with business logic
- Don't create circular dependencies
- Don't expose internal implementation details

## Checklist for New Composables

- [ ] File follows naming convention
- [ ] Function uses `use` prefix
- [ ] Imports are organized (vue, sdk, ui, internal)
- [ ] Returns reactive refs/computed
- [ ] Error handling implemented
- [ ] Loading states provided
- [ ] TypeScript types defined
- [ ] Data transformers use `fromRaw` prefix
- [ ] Exported from parent module (if sub-module)
- [ ] Query composables used for API calls
- [ ] No side effects in computed properties
- [ ] Documentation for complex logic

## Examples from Codebase

### Simple Query Composable
```typescript
// auth.ts
export function useAuthConfirmation() {
  const sdk = useSdk();
  const currentUser = useCurrentUser();
  
  const confirm = async (message?: string, copts?: any) => {
    // Implementation
  };
  
  return {
    confirm,
  };
}
```

### Complex Domain Composable
```typescript
// billing.ts
export function fromRawInvoiceItem(data: any) {
  const obj = fromRawData(
    [
      ['id'],
      ['description', 'name'],
      ['quantity'],
      ['unitPrice', 'price'],
      ['summary.amountTotal', 'total'],
      // More mappings...
    ],
    data,
  );
  return obj;
}

export function useInvoices(filter?, opts?) {
  return useServiceItems('billing-invoices', filter, {
    ...opts,
    select: data => data?.map(fromRawInvoiceItem),
  });
}
```

## Notes for AI Agents

When creating new composables:
1. Check existing patterns in similar domains
2. Reuse query composables for API operations
3. Follow the established transformation patterns
4. Ensure proper TypeScript typing
5. Test error scenarios
6. Verify reactive updates work correctly
7. Document complex business logic
8. Consider performance implications of computed properties
9. Ensure composables are reusable across components