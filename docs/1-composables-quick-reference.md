# Mycure Composables Quick Reference

> Your cheatsheet for the most commonly used patterns and utilities

## 🔥 Hot Patterns - The Big Three

### 1. `useServiceItems()` - List Management (🔥 200+ uses)

```typescript
// The pattern you'll use 80% of the time
const patients = useServiceItems(
  'personal-details',              // Service endpoint
  { facility: org.value?.id },     // Filter
  searchString,                     // Search (reactive)
  { page: 1, pageSize: 10 },       // Pagination
  {
    select: fromRawPatient,         // API → UI
    parse: toRawPatient,           // UI → API
    toastActions: true             // Auto notifications
  }
);

// What you get back:
const { 
  data,          // Reactive list
  loading,       // Loading state
  handleCreate,  // Create function
  handleUpdate,  // Update function
  handleDelete,  // Delete function
  search,        // Search ref
  pagination     // Pagination ref
} = patients;
```

### 2. `fromRawData()` - Data Transformation (🔥 150+ uses)

```typescript
// Transform API response to UI format
export function fromRawPatient(data) {
  return fromRawData([
    ['id'],                           // Same key
    ['uid', 'id'],                   // Rename
    ['name.first', 'firstName'],     // Nested to flat
    ['dateOfBirth', undefined, toDate], // With formatter
    ['account', undefined, fromRawData([...])], // Nested object
    ['items', undefined, v => v?.map(fromRawItem)] // Array
  ], data);
}
```

### 3. `toFieldConfigOptions()` - Dropdown Options (🔥 100+ uses)

```typescript
// Create searchable dropdown options
const patientOptions = toFieldConfigOptions(usePatients(), {
  select: v => ({
    id: v.id,
    label: `${v.name} - ${v.email}`,
    meta: v  // Keep full object
  })
});
```

---

## 🔥 Copy-Paste Templates

### Complete CRUD Module Template

```typescript
// composables/your-entity.ts
import { useServiceItems } from './query';
import { fromRawData, toDateIso8601 } from './utils';
import { useActiveOrganization } from '@lfh/sdk/organizations';

// 1. Transformations
export function fromRawEntity(data) {
  return fromRawData([
    ['id'],
    ['name'],
    ['status'],
    ['createdAt', undefined, toDateIso8601]
  ], data);
}

export function toRawEntity(data) {
  return fromRawData([
    ['id'],
    ['name'],
    ['status']
  ], data);
}

// 2. List composable
export function useEntities(filter?, search?, pagination?) {
  const org = useActiveOrganization();
  
  return useServiceItems('service-endpoint', 
    filter || { facility: org.value?.id },
    search,
    pagination,
    {
      select: fromRawEntity,
      parse: toRawEntity,
      parseCreate: data => ({
        facility: org.value?.id,
        ...toRawEntity(data)
      }),
      toastActions: true
    }
  );
}

// 3. Dropdown options
export function useEntityOptions() {
  return toFieldConfigOptions(useEntities(), {
    select: v => ({ id: v.id, label: v.name })
  });
}
```

### DataTableCrud Component

```vue
<template>
  <DataTableCrud
    v-bind="tableProps"
    :field-config="fieldConfig"
    create-action
    edit-action
    delete-action
  />
</template>

<script setup>
import { toDataTableProps } from '#/composables/query';
import { useEntities } from '#/composables/your-entity';

const tableProps = toDataTableProps(useEntities());

const fieldConfig = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      name: { type: 'text', label: 'Name', validate: 'required' },
      status: {
        type: 'text',
        label: 'Status',
        input: {
          component: 'select',
          options: [
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' }
          ]
        }
      }
    }
  }
};
</script>
```

### Form with AutoForm

```vue
<template>
  <AutoForm
    v-model="formData"
    :field-config="formConfig"
    @submit="handleSubmit"
  />
</template>

<script setup>
const formData = ref({});

const formConfig = {
  type: 'object',
  properties: {
    name: {
      type: 'text',
      label: 'Name',
      validate: 'required'
    },
    email: {
      type: 'email',
      label: 'Email',
      validate: 'required|email'
    },
    patient: {
      type: 'text',
      label: 'Patient',
      input: {
        component: 'combobox',
        options: patientOptions,  // From toFieldConfigOptions
        props: { searchable: true }
      }
    }
  }
};
</script>
```

---

## ⭐ Essential Utilities

### Organization Context (Used Everywhere!)

```typescript
import { useActiveOrganization } from '@lfh/sdk/organizations';

// Always filter by organization
const org = useActiveOrganization();
const filter = { facility: org.value?.id };

// Add to creates
parseCreate: data => ({
  ...data,
  facility: org.value?.id
})
```

### Cache Invalidation

```typescript
import { useInvalidateCache } from './query';

const invalidateCache = useInvalidateCache();

// Single cache
await invalidateCache(['personal-details']);

// Multiple caches (common pattern)
await Promise.all([
  invalidateCache(['personal-details']),
  invalidateCache(['medical-patients']),
  invalidateCache(['medical-encounters'])
]);
```

### Direct SDK Access

```typescript
import { useSdk } from '@lfh/sdk/core';

const sdk = useSdk();

// Custom operations
await sdk.patch('service', id, { status: 'archived' });
await sdk.create('service', data);
await sdk.delete('service', id);
```

---

## 📊 Field Configuration Cheatsheet

### Common Field Types

```typescript
// Text input (40% of fields)
{ type: 'text', name: 'name', label: 'Name', validate: 'required' }

// Select dropdown (30% of fields)
{
  type: 'text',
  name: 'status',
  label: 'Status',
  input: {
    component: 'select',
    options: [
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' }
    ]
  }
}

// Searchable combobox (20% of dropdowns)
{
  type: 'text',
  name: 'patient',
  label: 'Patient',
  input: {
    component: 'combobox',
    options: patientOptions,  // Async searchable
    props: { searchable: true, clearable: true }
  }
}

// Date picker (15% of fields)
{ type: 'date', name: 'birthDate', label: 'Date of Birth' }

// Boolean checkbox (10% of fields)
{ type: 'boolean', name: 'isActive', label: 'Active' }

// Textarea
{
  type: 'text',
  name: 'notes',
  label: 'Notes',
  input: { component: 'textarea', props: { rows: 4 } }
}

// Number input
{ type: 'number', name: 'quantity', label: 'Quantity', validate: 'min:0' }

// Email
{ type: 'email', name: 'email', label: 'Email', validate: 'email' }
```

### Validation Rules

```typescript
// Common validators
validate: 'required'
validate: 'required|min:3|max:100'
validate: 'required|email'
validate: 'required|numeric|min:0'
validate: 'required|regex:/^[A-Z0-9]+$/'

// Function validator
validate: (value) => {
  if (!value) return 'Required';
  if (value.length < 3) return 'Too short';
  return true;  // Valid
}
```

### Array Fields

```typescript
{
  type: 'array',
  name: 'items',
  label: 'Items',
  items: {
    type: 'object',
    properties: {
      name: { type: 'text', label: 'Name' },
      quantity: { type: 'number', label: 'Quantity' }
    }
  },
  itemSearch: true,  // Enable search
  itemSort: true,    // Enable sorting
  itemExport: true   // Enable export
}
```

---

## 🔥 Common Patterns by Feature

### Patient Management

```typescript
// Get patients with search
const patients = useServiceItems('personal-details', 
  { facility: org.value?.id, archivedAt: { $exists: false } },
  searchString,
  { page: 1, pageSize: 20 }
);

// Patient dropdown options
const patientOptions = toFieldConfigOptions(usePatients(), {
  select: v => ({
    id: v.id,
    label: `${v.name.firstName} ${v.name.lastName}`,
    subtitle: `DOB: ${formatDate(v.dateOfBirth)}`
  })
});
```

### Billing/Invoices

```typescript
// Invoice with items
const invoices = useServiceItems('billing-invoices', filter, search, pagination, {
  select: fromRawInvoice,
  parse: toRawInvoice,
  parseUpdate: (data, original) => {
    // Auto-calculate totals
    const items = data.items?.map(item => ({
      ...item,
      total: item.quantity * item.unitPrice * (1 + item.taxRate)
    }));
    return {
      ...data,
      items,
      total: items?.reduce((sum, i) => sum + i.total, 0)
    };
  }
});
```

### Inventory Products

```typescript
// Products with variants
const products = useServiceItems('inventory-products', 
  { facility: org.value?.id, type: 'product' },
  search,
  pagination,
  {
    select: fromRawProduct,
    parse: toRawProduct,
    // Custom stock checking
    project: (product) => ({
      ...product,
      inStock: product.variants?.some(v => v.quantity > 0),
      totalStock: product.variants?.reduce((sum, v) => sum + v.quantity, 0)
    })
  }
);
```

### Diagnostic Orders

```typescript
// Orders with access control
const orders = useServiceItems('diagnostic-orders', filter, search, pagination, {
  select: (order) => {
    // Check whitelist access
    order.tests = order.tests?.map(test => ({
      ...test,
      hasAccess: hasTestResultAccess(test, currentUser.value?.id)
    }));
    return fromRawOrder(order);
  }
});
```

---

## 🚀 Performance Tips

### Caching Strategies

```typescript
// Reference data (changes rarely) - 30 min cache
staleTime: 1000 * 60 * 30

// Active data (changes frequently) - 5 min cache
staleTime: 1000 * 60 * 5

// Real-time data - 1 min cache
staleTime: 1000 * 60

// No cache (always fresh)
staleTime: 0
```

### Pagination Best Practices

```typescript
// Standard pagination
{ page: 1, pageSize: 20 }  // Default

// Large lists
{ page: 1, pageSize: 50 }  // Tables

// Infinite scroll
{ page: 1, pageSize: 10 }  // Mobile/scroll
```

### Search Optimization

```typescript
// Debounced search (built-in 300ms)
search.value = 'search term';  // Automatically debounced

// Custom search mapper for complex queries
searchMapper: (search, query) => ({
  ...query,
  $or: [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
    { phone: { $regex: search, $options: 'i' } }
  ]
})
```

---

## ⚠️ Common Gotchas

### Always Include Organization Filter

```typescript
// ❌ WRONG - Security risk!
useServiceItems('service', {})

// ✅ CORRECT
useServiceItems('service', { facility: org.value?.id })
```

### Don't Bypass Query Layer

```typescript
// ❌ WRONG - No caching/reactivity
const data = await sdk.list('service')

// ✅ CORRECT
const { data } = useServiceItems('service')
```

### Handle Errors in Actions

```typescript
// ❌ WRONG
await handleCreate(data)

// ✅ CORRECT
try {
  await handleCreate(data)
} catch (error) {
  console.error('Failed to create:', error)
  // Handle error appropriately
}
```

### Transform Both Directions

```typescript
// ❌ WRONG - Only one direction
export function fromRawEntity(data) { /* ... */ }

// ✅ CORRECT - Both directions
export function fromRawEntity(data) { /* ... */ }
export function toRawEntity(data) { /* ... */ }
```

---

## 📍 File Locations

```
apps/mycure/src/composables/
├── query.ts              # ⭐ Core utilities
├── utils.ts              # ⭐ Transformations
├── emr.patients.ts       # Patient management
├── billing.ts            # Billing/invoices
├── inventory.products.ts # Inventory
├── diagnostics.orders.ts # Lab orders
└── [domain].ts          # Other domains

packages/
├── sdk-vue3/            # SDK composables
├── ui/                  # UI components
│   └── components/
│       ├── data/
│       │   ├── field/   # AutoForm system
│       │   └── data-table/ # DataTableCrud
└── sdk/                 # Core SDK
```

---

## 🎯 Quick Decision Guide

| Need to... | Use this... |
|------------|------------|
| Fetch a list | `useServiceItems()` |
| Fetch single item | `useServiceItem()` |
| Transform API data | `fromRawData()` |
| Create dropdown options | `toFieldConfigOptions()` |
| Build a CRUD table | `DataTableCrud` + `toDataTableProps()` |
| Build a form | `AutoForm` + field config |
| Invalidate cache | `useInvalidateCache()` |
| Get org context | `useActiveOrganization()` |
| Direct API call | `useSdk()` |

---

*Your go-to reference for Mycure composables. Keep this handy!*