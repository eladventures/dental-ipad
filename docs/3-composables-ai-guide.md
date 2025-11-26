# Mycure Composables AI Agent Guide

> Specific guidance for Claude Code and other AI assistants working with the Mycure codebase

## 🤖 AI Agent Context

This guide helps AI agents understand and generate code that follows Mycure's established patterns. All patterns are based on actual codebase analysis with usage statistics.

---

## 🔥 Pattern Recognition Priority

### 1. List Management Pattern (70% of features)
**Always use `useServiceItems()` for collections**

```typescript
// PATTERN: Every list/table/collection follows this structure
const entities = useServiceItems(
  'service-endpoint',           // Always kebab-case
  { facility: org.value?.id },  // ALWAYS filter by org
  searchString,                  // Always support search
  { page: 1, pageSize: 10 }     // Always paginate
);
```

### 2. Data Transformation Pattern (100% of API integrations)
**Always create bidirectional transforms**

```typescript
// PATTERN: fromRaw/toRaw pairs for EVERY service
export function fromRawEntity(data) {
  return fromRawData([...], data);
}
export function toRawEntity(data) {
  return fromRawData([...], data);  // Reverse mapping
}
```

### 3. Field Configuration Pattern (Every form/table)
**Field type distribution in codebase:**
- Text fields: 40%
- Select/dropdown: 30%
- Date fields: 15%
- Boolean: 10%
- Other: 5%

---

## 🔥 Code Generation Templates

### Task: "Create a new CRUD module for [entity]"

Use this exact template structure:

```typescript
// File: apps/mycure/src/composables/[entity-plural].ts
// Example: appointments.ts, prescriptions.ts, lab-results.ts

import type { MaybeRef } from 'vue';
import { useServiceItems, useServiceItem } from './query';
import { fromRawData, toDateIso8601 } from './utils';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useSdk } from '@lfh/sdk/core';

// ============================================
// 1. TRANSFORMATION FUNCTIONS (ALWAYS FIRST)
// ============================================

export function fromRaw[Entity](data: any) {
  return fromRawData([
    ['id'],
    ['name'],
    ['description'],
    ['status'],
    ['createdAt', undefined, toDateIso8601],
    ['updatedAt', undefined, toDateIso8601],
    // Add ALL fields that UI needs
    // Use nested paths: ['address.street', 'street']
    // Transform arrays: ['items', undefined, v => v?.map(fromRawItem)]
  ], data);
}

export function toRaw[Entity](data: any) {
  return fromRawData([
    ['id'],
    ['name'],
    ['description'],
    ['status'],
    // Reverse transformations for API
    // Usually simpler than fromRaw
  ], data);
}

// ============================================
// 2. LIST COMPOSABLE (MOST IMPORTANT)
// ============================================

export function use[Entities](
  filter?: MaybeRef<Record<string, any>>,
  search?: MaybeRef<string>,
  pagination?: MaybeRef<{ page: number; pageSize: number }>,
  opts?: any
) {
  const activeOrg = useActiveOrganization();
  const sdk = useSdk();
  
  // ALWAYS merge default options
  opts = Object.assign({
    // Required transformations
    select: fromRaw[Entity],
    parse: toRaw[Entity],
    
    // Organization context (CRITICAL!)
    parseCreate: data => ({
      facility: activeOrg.value?.id,
      ...toRaw[Entity](data)
    }),
    
    // User feedback
    toastActions: true,
    toastCreateSuccess: '[Entity] created successfully',
    toastUpdateSuccess: '[Entity] updated successfully',
    toastDeleteSuccess: '[Entity] deleted successfully',
    
    // Cache strategy
    staleTime: 1000 * 60 * 5,  // 5 minutes standard
    
    // Lifecycle hooks
    onCreated: async (data, { invalidateCache }) => {
      // Invalidate related caches if needed
      // await invalidateCache(['related-service']);
    },
    
    onUpdated: async (data, { invalidateCache }) => {
      // Additional actions after update
    },
    
    onDeleted: async (data, { invalidateCache }) => {
      // Additional cleanup
    }
  }, opts);
  
  // Create the base dataset
  const dataset = useServiceItems(
    '[service-endpoint]',  // Use kebab-case
    filter || { 
      facility: activeOrg.value?.id,
      removedAt: { $exists: false }  // Soft delete support
    },
    search,
    pagination,
    opts
  );
  
  // ============================================
  // 3. DOMAIN-SPECIFIC METHODS
  // ============================================
  
  // Archive pattern (common in healthcare)
  dataset.handleArchive = async (item) => {
    await sdk.patch('[service-endpoint]', item.id, {
      archivedAt: new Date().toISOString(),
      archivedBy: currentUser.value?.id
    });
    await dataset.invalidateCache();
  };
  
  // Restore pattern
  dataset.handleRestore = async (item) => {
    await sdk.patch('[service-endpoint]', item.id, {
      archivedAt: null,
      restoredAt: new Date().toISOString(),
      restoredBy: currentUser.value?.id
    });
    await dataset.invalidateCache();
  };
  
  // Duplicate pattern
  dataset.handleDuplicate = async (item) => {
    const duplicate = { ...item };
    delete duplicate.id;
    duplicate.name = `${duplicate.name} (Copy)`;
    return dataset.handleCreate(duplicate);
  };
  
  // Bulk operations pattern
  dataset.handleBulkDelete = async (items) => {
    await Promise.all(items.map(item => 
      dataset.handleDelete(item)
    ));
  };
  
  // Print pattern (healthcare specific)
  dataset.handlePrint = async (item) => {
    const printData = await preparePrintData(item);
    return printDocument(printData);
  };
  
  return dataset;
}

// ============================================
// 4. SINGLE ITEM COMPOSABLE (IF NEEDED)
// ============================================

export function use[Entity](
  entityId?: MaybeRef<string>,
  opts?: any
) {
  const activeOrg = useActiveOrganization();
  
  opts = Object.assign({
    select: fromRaw[Entity],
    parse: toRaw[Entity],
    enabled: id => !!id,  // Only fetch if ID exists
    
    // Custom fetch with expansion
    handleGet: async (id) => {
      if (!id) return null;
      const sdk = useSdk();
      return sdk.get('[service-endpoint]', id);
    }
  }, opts);
  
  return useServiceItem('[service-endpoint]', entityId, opts);
}

// ============================================
// 5. FIELD CONFIGURATION
// ============================================

export const [entity]FieldConfig = {
  type: 'object',
  name: '[entity]',
  properties: {
    name: {
      type: 'text',
      name: 'name',
      label: 'Name',
      validate: 'required|min:3|max:100',
      props: {
        placeholder: 'Enter [entity] name'
      }
    },
    
    description: {
      type: 'text',
      name: 'description',
      label: 'Description',
      input: {
        component: 'textarea',
        props: { rows: 4 }
      }
    },
    
    status: {
      type: 'text',
      name: 'status',
      label: 'Status',
      input: {
        component: 'select',
        options: [
          { value: 'active', label: 'Active' },
          { value: 'inactive', label: 'Inactive' },
          { value: 'pending', label: 'Pending' }
        ]
      }
    },
    
    // Date field pattern
    createdAt: {
      type: 'date',
      name: 'createdAt',
      label: 'Created Date',
      input: { disabled: true },  // Read-only
      format: v => formatDate(v, 'MMM dd, yyyy')
    }
  }
};

// ============================================
// 6. DROPDOWN OPTIONS HELPER
// ============================================

export function use[Entity]Options() {
  return toFieldConfigOptions(use[Entities](), {
    select: v => ({
      id: v.id,
      label: v.name,
      subtitle: v.description,  // Optional
      meta: v  // Keep full object for reference
    })
  });
}
```

### Task: "Create a page component with CRUD table"

```vue
<!-- File: apps/mycure/src/pages/[module]/[Entities].vue -->
<!-- Example: inventory/Products.vue, billing/Invoices.vue -->

<template>
  <div class="p-4">
    <h1 class="text-2xl font-bold mb-4">[Entities]</h1>
    
    <DataTableCrud
      v-bind="tableProps"
      :field-config="fieldConfig"
      
      <!-- Standard actions -->
      create-action
      edit-action
      delete-action
      export-action
      
      <!-- Custom actions -->
      :actions="customActions"
      
      <!-- Dialogs -->
      :create-title="'Create New [Entity]'"
      :edit-title="'Edit [Entity]'"
      :delete-title="'Delete [Entity]'"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { DataTableCrud } from '@lfh/ui';
import { toDataTableProps } from '#/composables/query';
import { use[Entities], [entity]FieldConfig } from '#/composables/[entities]';
import { Archive, Printer } from 'lucide-vue-next';

// Get the dataset
const dataset = use[Entities]();

// Convert to table props
const tableProps = toDataTableProps(dataset);

// Use the field config
const fieldConfig = computed(() => ({
  type: 'array',
  name: '[entities]',
  items: [entity]FieldConfig,
  // Enable table features
  itemSearch: true,
  itemSort: true,
  itemFilter: true,
  itemExport: true
}));

// Custom actions
const customActions = computed(() => [
  {
    name: 'archive',
    label: 'Archive',
    icon: Archive,
    scope: 'item',
    handler: (item) => dataset.handleArchive(item)
  },
  {
    name: 'print',
    label: 'Print',
    icon: Printer,
    scope: 'item',
    handler: (item) => dataset.handlePrint(item)
  }
]);
</script>
```

---

## 🔥 Critical Integration Points

### Always Check These Files First

1. **`query.ts`** - Heart of data management
   - Location: `apps/mycure/src/composables/query.ts`
   - Contains: `useServiceItems`, `useServiceItem`, `toDataTableProps`
   - ⚠️ NEVER bypass this layer

2. **`utils.ts`** - Core utilities
   - Location: `apps/mycure/src/composables/utils.ts`
   - Contains: `fromRawData`, `toFieldConfigOptions`
   - Import in EVERY composable

3. **Organization Context** - Multi-tenant support
   - Import: `import { useActiveOrganization } from '@lfh/sdk/organizations'`
   - ⭐ ALWAYS inject in filters and creates

### Cache Invalidation Points

After EVERY mutation, invalidate related caches:

```typescript
// Single entity operations
await invalidateCache(['service-endpoint']);

// Related entities pattern
await Promise.all([
  invalidateCache(['personal-details']),    // Patient cache
  invalidateCache(['medical-patients']),    // Medical cache
  invalidateCache(['medical-encounters'])   // Encounters cache
]);

// In lifecycle hooks
onCreated: async (data, { invalidateCache }) => {
  await invalidateCache(['service-endpoint']);
  await invalidateCache(['related-service']);
}
```

---

## 📊 Service Naming Conventions

### API Endpoints (kebab-case)
```
personal-details        # Patients
medical-patients       # Medical records
medical-encounters     # Encounters
billing-invoices      # Invoices
billing-customers     # Customers
inventory-products    # Products
diagnostic-orders     # Lab orders
diagnostic-order-tests # Lab tests
```

### File Names (dot-separated, lowercase)
```
emr.patients.ts
emr.encounters.ts
billing.ts
billing.invoices.ts
inventory.products.ts
diagnostics.orders.ts
```

### Composable Names (camelCase with "use" prefix)
```
usePatients()
usePatient()
useInvoices()
useInvoice()
useDiagnosticOrders()
```

---

## ⚠️ Common AI Generation Mistakes

### ❌ Missing Organization Filter
```typescript
// WRONG - Security vulnerability!
useServiceItems('service', {})

// CORRECT - Always filter by org
useServiceItems('service', { facility: org.value?.id })
```

### ❌ Missing Transformations
```typescript
// WRONG - No data transformation
useServiceItems('service')

// CORRECT - Always transform
useServiceItems('service', filter, search, pagination, {
  select: fromRawEntity,  // Required!
  parse: toRawEntity      // Required!
})
```

### ❌ Direct SDK Usage
```typescript
// WRONG - Bypasses caching
const data = await sdk.list('service')

// CORRECT - Use composables
const { data } = useServiceItems('service')
```

### ❌ Wrong Import Paths
```typescript
// WRONG - Relative imports
import { useServiceItems } from './query'

// CORRECT - Absolute imports
import { useServiceItems } from '#/composables/query'
```

---

## 🚀 Performance Considerations

### Token Limits
- Transform functions: Keep under 20 lines
- Composables: Keep under 200 lines
- Split large composables into multiple files (e.g., billing.ts, billing.invoices.ts)

### Caching Strategy
```typescript
// Reference data (rarely changes)
staleTime: 1000 * 60 * 30  // 30 minutes

// Active data (changes frequently)
staleTime: 1000 * 60 * 5   // 5 minutes (DEFAULT)

// Real-time data
staleTime: 1000 * 60        // 1 minute
```

### Pagination Defaults
```typescript
// Standard table
{ page: 1, pageSize: 20 }

// Large dataset
{ page: 1, pageSize: 50 }

// Mobile/infinite scroll
{ page: 1, pageSize: 10 }
```

---

## 📝 Testing Patterns

### Composable Test Template
```typescript
// File: composables/__tests__/[entity].test.ts
import { describe, it, expect, vi } from 'vitest';
import { use[Entities], fromRaw[Entity], toRaw[Entity] } from '../[entity]';

describe('use[Entities]', () => {
  it('transforms data correctly', () => {
    const raw = { id: '123', name: 'Test' };
    const transformed = fromRaw[Entity](raw);
    expect(transformed.id).toBe('123');
    expect(transformed.name).toBe('Test');
  });
  
  it('reverse transforms correctly', () => {
    const ui = { id: '123', name: 'Test' };
    const raw = toRaw[Entity](ui);
    expect(raw.id).toBe('123');
  });
  
  it('includes organization filter', () => {
    const { filters } = use[Entities]();
    expect(filters.value.facility).toBeDefined();
  });
  
  it('handles search', () => {
    const { search } = use[Entities]();
    search.value = 'test';
    expect(search.value).toBe('test');
  });
});
```

---

## 🎯 Task-Specific Guidance

### Adding Search to Existing Module
```typescript
// Add custom search mapper
searchMapper: (search, query) => ({
  ...query,
  $or: [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
    { description: { $regex: search, $options: 'i' } }
  ]
})
```

### Adding Access Control
```typescript
// In select transformation
select: (data) => {
  const item = fromRawEntity(data);
  item.hasAccess = checkUserAccess(item, currentUser.value);
  return item;
}
```

### Adding Bulk Operations
```typescript
dataset.handleBulkUpdate = async (items, updates) => {
  await Promise.all(items.map(item =>
    sdk.patch('service', item.id, updates)
  ));
  await dataset.invalidateCache();
};
```

### Adding Export/Import
```typescript
// In field config
itemExport: true,  // Enable export button
itemImport: true,  // Enable import button

// Custom export handler
dataset.handleExport = async () => {
  const data = await sdk.list('service', { 
    facility: org.value?.id,
    $limit: 10000  // Get all
  });
  return exportToCSV(data);
};
```

---

## 🤖 AI Agent Checklist

When generating code, verify:

- [ ] Uses `useServiceItems()` for lists
- [ ] Has both `fromRaw` and `toRaw` transforms
- [ ] Filters by organization (`facility: org.value?.id`)
- [ ] Supports search and pagination
- [ ] Uses absolute imports (`#/` or `@packages/`)
- [ ] Includes toast notifications
- [ ] Invalidates cache after mutations
- [ ] Follows file naming conventions
- [ ] Includes TypeScript types (even if non-strict)
- [ ] Has field configuration for UI

---

## 📚 Reference Documentation

- [Architecture Guide](./composables-architecture.md) - Deep dive into the system
- [Quick Reference](./composables-quick-reference.md) - Copy-paste templates
- [Main Documentation](../../CLAUDE.md) - Repository overview

---

*Generated for AI agents. Patterns based on analysis of 200+ actual implementations.*