# Inventory Transaction Form Pattern Guide

**Last Updated:** October 2024
**Status:** Active Implementation Pattern

## Overview

This guide documents the **Transform Field Config Pattern** used in inventory transaction forms. This pattern allows parent pages to customize transaction-specific field behavior (visibility, disabled state, validation) without bloating the shared `TransactionForm.vue` component.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [The Transform Field Config Pattern](#the-transform-field-config-pattern)
3. [Quantity Validation System](#quantity-validation-system)
4. [Reactive Products Filtering](#reactive-products-filtering)
5. [Implementation Guide](#implementation-guide)
6. [Complete Example: Purchase Orders](#complete-example-purchase-orders)
7. [Migration Guide](#migration-guide)

---

## Architecture Overview

### Component Hierarchy

```
PurchaseOrders.vue (Page)
└── TransactionForm.vue (Shared Component)
    └── AutoForm.vue (Metadata Section)
    └── DataTable.vue (Items Section)
```

### Key Files

| File | Purpose |
|------|---------|
| `@packages/ui/src/components/inventory/transaction/TransactionForm.vue` | Shared transaction form component |
| `@packages/ui/src/components/inventory/transaction/types.ts` | TypeScript type definitions |
| `@packages/ui/src/components/inventory/transaction/constants.ts` | Base field configurations |
| `@apps/mycure/src/pages/inventory/PurchaseOrders.vue` | Example implementation (purchase-order type) |

---

## The Transform Field Config Pattern

### Problem Solved

**Before:** Transaction-type-specific logic was hardcoded in `TransactionForm.vue`, causing:
- Complex nested conditionals based on `transactionType`
- Difficulty maintaining multiple transaction types
- Tight coupling between shared component and specific use cases

**After:** Each parent page defines its own field customization logic via a transformer function.

### Pattern Components

#### 1. Type Definition (`types.ts`)

```typescript
export interface TransactionFormProps {
  // ... other props

  /**
   * Optional function to transform field configuration
   * @param config - Base field configuration from TRANSACTION_FIELDS_CONFIG
   * @param transactionType - The current transaction type (e.g., 'purchase-order')
   * @param transaction - The transaction being edited (undefined for create mode)
   * @returns Modified field configuration
   */
  transformFieldConfig?: (
    config: any,
    transactionType: string,
    transaction?: Transaction
  ) => any;
}
```

#### 2. Base Configuration (`constants.ts`)

```typescript
export const TRANSACTION_FIELDS_CONFIG: PartialFieldConfig<Transaction> = {
  type: 'object',
  properties: {
    supplier: {
      label: 'Supplier',
      input: {
        component: 'select',
        visible: false,  // Hidden by default
        validate: 'required',
        props: { /* ... */ }
      }
    },
    stockRoom: {
      label: 'Destination Stock Room',
      input: {
        component: 'select',
        validate: 'required',
        props: { /* ... */ }
      }
    },
    // ... other fields
  }
};
```

#### 3. TransactionForm Implementation

```typescript
// In TransactionForm.vue
const fieldsConfig = computed(() => {
  // Start with base configuration
  const config: any = structuredClone(fieldsConfigBase);

  // Populate options from props
  config.properties.stockRoom.input.options = props.stockRooms;
  config.properties.sourceStockRoom.input.options = props.stockRooms;
  config.properties.supplier.input.options = props.suppliers;

  // Apply parent-provided transformation
  if (props.transformFieldConfig) {
    return props.transformFieldConfig(
      config,
      transactionType.value,
      transaction.value
    );
  }

  return config;
});
```

#### 4. Parent Page Implementation

```typescript
// In PurchaseOrders.vue
const transformPurchaseOrderFieldConfig = (
  config: any,
  _transactionType: string,
  transaction: any
) => {
  // Configure stockRoom field
  config.properties.stockRoom.input.props.disabled = !!transaction;

  // Configure stockDue field - visible for purchase orders
  config.properties.stockDue.input.props.disabled = !!transaction;
  config.properties.stockDue.input.visible = true;

  // Configure supplier field - visible for purchase orders
  config.properties.supplier.input.props.disabled = !!transaction;
  config.properties.supplier.input.visible = true;

  // Hide fields not used in purchase orders
  config.properties.sourceStockRoom.input.visible = false;
  config.properties.reason.input.visible = false;

  return config;
};

// Pass to TransactionForm
<TransactionForm
  transaction-type="purchase-order"
  :transform-field-config="transformPurchaseOrderFieldConfig"
  /* ... other props */
/>
```

---

## Quantity Validation System

### Overview

The transaction form implements transaction-type-specific quantity validation to ensure data integrity and prevent invalid operations. Three validators handle different business rules for adjustments, dispenses, and other transaction types.

### Validator Types

#### 1. Adjustment Quantity Validator (`createAdjustmentQuantityValidator`)

**Purpose**: Stock adjustment transactions where quantities can be positive (additions) or negative (removals).

**Validation Rules**:
- Product must be selected
- Quantity cannot be 0, undefined, or null
- **Positive values**: No limit (stock additions)
- **Negative values**: Cannot exceed current stock (stock removals)

**Error Messages**:
```typescript
"Please select a product first"
"Quantity cannot be empty or zero"
"Cannot remove {abs(value)} items. Only {currentStock} available in stock"
```

**Use Case**: Stock adjustments, corrections, manual stock changes

#### 2. Dispense Quantity Validator (`createDispenseQuantityValidator`)

**Purpose**: Sales and dispense transactions where stock is consumed.

**Validation Rules**:
- Product must be selected
- Quantity must be at least 1 (no negatives, no zero)
- Quantity cannot exceed current stock (prevents over-dispensing)

**Error Messages**:
```typescript
"Please select a product first"
"Quantity must be at least 1"
"Cannot dispense {value} items. Only {currentStock} available in stock"
```

**Use Case**: Sales transactions, stock dispenses, customer orders

#### 3. Basic Quantity Validator (`createBasicQuantityValidator`)

**Purpose**: General transactions where only positive quantities are needed.

**Validation Rules**:
- Product must be selected
- Quantity must be at least 1 (no negatives, no zero)
- **No stock validation** (for purchase orders, stock requests, etc.)

**Error Messages**:
```typescript
"Please select a product first"
"Quantity must be at least 1"
```

**Use Case**: Purchase orders, stock requests, stock transfers, other transaction types

### Validation Matrix

| Transaction Type | Validator | Min Value | Max Value | Stock Check |
|-----------------|-----------|-----------|-----------|-------------|
| `adjustment` | `createAdjustmentQuantityValidator` | Can be negative | No limit | Only for negatives |
| `sales` (dispense) | `createDispenseQuantityValidator` | 1 | Current stock | Yes |
| `purchase-order` | `createBasicQuantityValidator` | 1 | No limit | No |
| `stock-request` | `createBasicQuantityValidator` | 1 | No limit | No |
| `stock-transfer` | `createBasicQuantityValidator` | 1 | No limit | No |
| Other types | `createBasicQuantityValidator` | 1 | No limit | No |

### Implementation in TransactionForm

The validators are automatically applied based on transaction type in `TransactionForm.vue`:

```typescript
// File: @packages/ui/src/components/inventory/transaction/TransactionForm.vue
const itemsDependencies = computed(() => ({
  product: (value: any, config: any, ctx: any) => {
    const hasProduct = !!value?.id;

    // Disable quantity field if no product is selected
    config.properties.quantity.disabled = !hasProduct;

    // Set appropriate validator based on transaction type
    if (hasProduct) {
      if (transactionType.value === 'adjustment') {
        // Adjustment: allows positive/negative, validates stock for negative
        config.properties.quantity.validate = createAdjustmentQuantityValidator(value);
      } else if (transactionType.value === 'sales') {
        // Dispense/Sales: only positive, cannot exceed stock
        config.properties.quantity.validate = createDispenseQuantityValidator(value);
      } else {
        // All other types: only positive values
        config.properties.quantity.validate = createBasicQuantityValidator(value);
      }
    }

    return config;
  }
}));
```

### Stock Data Resolution

All validators use the same stock resolution logic to handle different data structures:

```typescript
const currentStock =
  product?.stock ??
  product?.stock?.quantity ??
  product?.$populated?.stock?.quantity ??
  0;
```

This ensures compatibility with:
- Populated stock objects: `product.$populated.stock.quantity`
- Direct stock objects: `product.stock.quantity`
- Simple stock values: `product.stock`
- Missing stock: defaults to `0`

### Adding Custom Validators

To create a custom validator for a specific transaction type:

```typescript
// In constants.ts
export function createCustomTransactionValidator(product: any) {
  return (value: number, ctx: any): string | true => {
    // 1. Check product selection
    if (!product || !product.id) {
      return 'Please select a product first';
    }

    // 2. Implement your validation logic
    if (value < 1) {
      return 'Quantity must be at least 1';
    }

    // 3. Add stock validation if needed
    const currentStock = product?.stock ??
                        product?.stock?.quantity ??
                        product?.$populated?.stock?.quantity ??
                        0;

    if (value > currentStock * 0.5) {
      return `Cannot exceed 50% of stock (${currentStock * 0.5} units)`;
    }

    return true;
  };
}
```

Then apply it in the parent component's transform function or directly in TransactionForm.vue's itemsDependencies.

### File Locations

**Validator Definitions**:
- `@packages/ui/src/components/inventory/transaction/constants.ts` (lines 17-95)

**Validator Application**:
- `@packages/ui/src/components/inventory/transaction/TransactionForm.vue` (lines 220-248)

**Exports**:
```typescript
import {
  createAdjustmentQuantityValidator,
  createDispenseQuantityValidator,
  createBasicQuantityValidator
} from '@packages/ui/src/components/inventory/transaction/constants';
```

---

## Reactive Products Filtering

### Problem: Products Should Filter by Selected StockRoom

When creating a purchase order, the products list should only show items available in the selected stock room.

### Solution: Reactive Query Pattern

#### ❌ **Incorrect Approach** (Doesn't Work)

```typescript
// THIS DOESN'T WORK - Computed refs don't unwrap during object spreading
const products = toFieldConfigOptions(
  useServiceList(
    useInventoryStockConfigurationListProps({
      query: computed(() => ({
        stockRoom: model.value?.stockRoom
      }))
    })
  )
);
```

**Why it fails:** The SDK code does `...opts.query`, which spreads the computed ref object itself, not its value.

#### ✅ **Correct Approach** (Works)

```typescript
import { ref, watch, reactive } from 'vue';

// 1. Create model ref with proper typing
const model = ref<any>(null);

// 2. Create reactive query object
const productsQueryReactive = reactive<any>({});

// 3. Watch stockRoom and mutate the reactive object
watch(() => model.value?.stockRoom, (stockRoom) => {
  // Clear existing properties
  Object.keys(productsQueryReactive).forEach(key => {
    delete productsQueryReactive[key];
  });

  // Set new property if stockRoom exists
  if (stockRoom) {
    productsQueryReactive.stockRoom = stockRoom;
  }
}, { immediate: true });

// 4. Pass reactive object to SDK
const products = toFieldConfigOptions(
  useServiceList(
    useInventoryStockConfigurationListProps({
      query: productsQueryReactive,  // ← Reactive object, not computed!
      alwaysSellable: true,
    }),
  ), {
    select: (v: any) => ({ id: v.id, name: v.variantName, ...v }),
  }
);
```

**Why it works:**
- `reactive()` creates a proxy object that Vue tracks
- When we mutate properties, Vue's reactivity system detects changes
- The SDK spreads `...productsQueryReactive`, accessing its properties
- Vue's dependency tracking triggers re-computation when properties change
- TanStack Query (used internally) detects query changes and refetches

### Reactivity Flow Diagram

```
User selects stockRoom
    ↓
model.value.stockRoom changes
    ↓
watch() callback fires
    ↓
productsQueryReactive properties mutated
    ↓
SDK's computed query re-evaluates (spreads reactive object)
    ↓
TanStack Query detects queryKey change
    ↓
API refetch triggered with { stockRoom: 'value' }
    ↓
Products list updates
```

---

## Implementation Guide

### Step-by-Step: Adding Transform Pattern to a New Page

#### Step 1: Import Required Dependencies

```typescript
import { ref, watch, reactive } from 'vue';
import { useInventoryStockConfigurationListProps } from '@lfh/sdk/inventory';
import { toFieldConfigOptions } from '#/composables/utils';
import { TransactionForm } from '@lfh/ui/components/inventory/transaction';
```

#### Step 2: Create Model and Reactive Query

```typescript
// Model ref to track transaction data
const model = ref<any>(null);

// Reactive query for products filtering
const productsQueryReactive = reactive<any>({});

watch(() => model.value?.stockRoom, (stockRoom) => {
  // Clear and update query
  Object.keys(productsQueryReactive).forEach(key => {
    delete productsQueryReactive[key];
  });
  if (stockRoom) {
    productsQueryReactive.stockRoom = stockRoom;
  }
}, { immediate: true });
```

#### Step 3: Configure Products with Reactive Query

```typescript
const products = toFieldConfigOptions(
  useServiceList(
    useInventoryStockConfigurationListProps({
      query: productsQueryReactive,
      alwaysSellable: true,
    }),
  ), {
    select: (v: any) => ({ id: v.id, name: v.variantName, ...v }),
  }
);
```

#### Step 4: Create Transform Function

```typescript
const transformFieldConfig = (
  config: any,
  _transactionType: string,
  transaction: any
) => {
  // Example: Configure fields based on your transaction type

  // Disable fields when editing (not creating)
  const isEditing = !!transaction;
  config.properties.stockRoom.input.props.disabled = isEditing;

  // Show/hide fields based on transaction type
  config.properties.supplier.input.visible = true;
  config.properties.sourceStockRoom.input.visible = false;

  // Add validation or other customizations
  // config.properties.stockDue.input.validate = 'required';

  return config;
};
```

#### Step 5: Use in Template

```vue
<template>
  <DataTable>
    <template #create-form="{ containerClass, submit, triggerDialog }">
      <TransactionForm
        transaction-type="your-transaction-type"
        :container-class="containerClass"
        :products="products"
        :stock-rooms="stockRooms"
        :suppliers="suppliers"
        :transform-field-config="transformFieldConfig"
        @update:transaction="model = $event"
        @cancel="triggerDialog"
        @create="submit"
      />
    </template>
  </DataTable>
</template>
```

---

## Complete Example: Purchase Orders

### Full Implementation

```typescript
// @apps/mycure/src/pages/inventory/PurchaseOrders.vue

<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, useServiceList } from '@lfh/sdk/core';
import {
  useInventoryTransactionListProps as useList,
  useInventoryStockRoomListProps,
  useInventorySupplierListProps,
  useInventoryStockConfigurationListProps
} from '@lfh/sdk/inventory';
import { toFieldConfigOptions } from '#/composables/utils';
import { fromRawTransaction, useTransactions } from '#/composables/inventory';
import { TransactionForm } from '@lfh/ui/components/inventory/transaction';
import { ref, watch, reactive } from 'vue';

// ============================================================================
// Data Table Setup
// ============================================================================

const props = useService(
  useList({
    includeRaw: true,
    query: {
      type: 'purchase',
      supplierType: 'inventory-supplier',
    },
  }),
);

props.visibleColumns = [
  'createdAt', 'status', 'startAt', 'expiresAt',
  'quantity', 'supplier', 'reason', 'stockRoom'
];

// ============================================================================
// Transaction Handlers
// ============================================================================

const { handleCreate, handleReceive, handleFinalize } = useTransactions(undefined, {
  enabled: () => false,
  parseCreate: data => ({
    ...data,
    type: 'purchase',
    supplierType: 'inventory-supplier',
    finalize: true,
  }),
});

props.onCreate = handleCreate;

// ============================================================================
// Form Model and Options
// ============================================================================

const model = ref<any>(null);

// Reactive query for products filtering by stockRoom
const productsQueryReactive = reactive<any>({});

watch(() => model.value?.stockRoom, (stockRoom) => {
  Object.keys(productsQueryReactive).forEach(key => {
    delete productsQueryReactive[key];
  });
  if (stockRoom) {
    productsQueryReactive.stockRoom = stockRoom;
  }
}, { immediate: true });

// Products - filtered by selected stockRoom
const products = toFieldConfigOptions(
  useServiceList(
    useInventoryStockConfigurationListProps({
      query: productsQueryReactive,
      alwaysSellable: true,
    }),
  ), {
    select: (v: any) => ({ id: v.id, name: v.variantName, ...v }),
  }
);

// Stock rooms
const stockRooms = toFieldConfigOptions(
  useServiceList(useInventoryStockRoomListProps()),
  { select: (v: any) => ({ id: v.name, name: v.name }) }
);

// Suppliers - using inventory suppliers
const suppliers = toFieldConfigOptions(
  useServiceList(useInventorySupplierListProps())
);

// ============================================================================
// Field Configuration Transformer
// ============================================================================

/**
 * Transforms field configuration for purchase-order transaction type
 * @param config - Base field configuration
 * @param _transactionType - Transaction type (not needed here, guaranteed to be 'purchase-order')
 * @param transaction - Existing transaction (undefined in create mode)
 */
const transformPurchaseOrderFieldConfig = (
  config: any,
  _transactionType: string,
  transaction: any
) => {
  // Disable stockRoom when editing (can't change after creation)
  config.properties.stockRoom.input.props.disabled = !!transaction;

  // Configure stockDue field
  config.properties.stockDue.input.props.disabled = !!transaction;
  config.properties.stockDue.input.visible = true;

  // Configure supplier field
  config.properties.supplier.input.props.disabled = !!transaction;
  config.properties.supplier.input.visible = true;

  // Hide fields not used in purchase orders
  config.properties.sourceStockRoom.input.visible = false;
  config.properties.reason.input.visible = false;

  return config;
};
</script>

<template>
  <Page
    title="Purchase Orders"
    subtitle="Track and manage inventory purchases from suppliers"
  >
    <DataTable
      v-bind="props"
      create-action
      edit-action
      delete-action
      create-dialog-class="h-[100vh] min-w-[100vw]"
      edit-dialog-class="h-[100vh] min-w-[100vw]"
    >
      <!-- Create Form -->
      <template #create-form="{ containerClass, submit, triggerDialog }">
        <TransactionForm
          transaction-type="purchase-order"
          :container-class="containerClass"
          :products="products"
          :stock-rooms="stockRooms"
          :suppliers="suppliers"
          :transform-field-config="transformPurchaseOrderFieldConfig"
          @update:transaction="model = $event"
          @cancel="triggerDialog"
          @create="submit"
        />
      </template>

      <!-- Edit Form -->
      <template #edit-form="{ containerClass, item, triggerDialog }">
        <TransactionForm
          :container-class="containerClass"
          :transaction="fromRawTransaction(item.raw)"
          :products="products"
          :stock-rooms="stockRooms"
          :suppliers="suppliers"
          :transform-field-config="transformPurchaseOrderFieldConfig"
          @update:transaction="model = $event"
          @cancel="triggerDialog"
          @finalize="handleFinalize(fromRawTransaction(item.raw)).then(() => triggerDialog())"
          @receive-items="handleReceive(fromRawTransaction(item.raw), $event).then(() => triggerDialog())"
        />
      </template>
    </DataTable>
  </Page>
</template>
```

---

## Migration Guide

### Migrating from Old Pattern

#### Before (Hardcoded in TransactionForm.vue)

```typescript
// ❌ OLD: In TransactionForm.vue
const fieldsConfig = computed(() => {
  const config = structuredClone(fieldsConfigBase);

  // Hardcoded transaction-specific logic
  if (transactionType.value === 'purchase-order') {
    config.properties.supplier.input.visible = true;
    config.properties.sourceStockRoom.input.visible = false;
  } else if (transactionType.value === 'stock-transfer') {
    config.properties.sourceStockRoom.input.visible = true;
    config.properties.supplier.input.visible = false;
  }
  // ... more conditionals

  return config;
});
```

#### After (Transformer Pattern)

```typescript
// ✅ NEW: In parent page (e.g., PurchaseOrders.vue)
const transformPurchaseOrderFieldConfig = (config, _type, transaction) => {
  config.properties.supplier.input.visible = true;
  config.properties.sourceStockRoom.input.visible = false;
  return config;
};

// In TransactionForm.vue (simplified)
const fieldsConfig = computed(() => {
  const config = structuredClone(fieldsConfigBase);
  if (props.transformFieldConfig) {
    return props.transformFieldConfig(config, transactionType.value, transaction.value);
  }
  return config;
});
```

### Products Data Source Migration

#### Before: Using Generic useProducts

```typescript
// ❌ OLD: Generic products without stockRoom filtering
import { useProducts } from '#/composables/inventory';

const products = toFieldConfigOptions(useProducts());
// Problem: Shows ALL products, not filtered by stockRoom
```

#### After: Using Stock Configurations with Reactive Query

```typescript
// ✅ NEW: Stock configurations with reactive filtering
import { useInventoryStockConfigurationListProps } from '@lfh/sdk/inventory';
import { reactive, watch } from 'vue';

const model = ref<any>(null);
const productsQueryReactive = reactive<any>({});

watch(() => model.value?.stockRoom, (stockRoom) => {
  Object.keys(productsQueryReactive).forEach(key => delete productsQueryReactive[key]);
  if (stockRoom) productsQueryReactive.stockRoom = stockRoom;
}, { immediate: true });

const products = toFieldConfigOptions(
  useServiceList(
    useInventoryStockConfigurationListProps({
      query: productsQueryReactive,
      alwaysSellable: true,
    })
  ),
  { select: (v: any) => ({ id: v.id, name: v.variantName, ...v }) }
);
// Solution: Only shows products from selected stockRoom
```

---

## Transaction Types Reference

### Common Transaction Types

| Transaction Type | Visible Fields | Disabled Fields (Edit Mode) | Notes |
|-----------------|----------------|----------------------------|-------|
| `purchase-order` | supplier, stockDue, stockRoom | stockRoom, supplier, stockDue | Purchase from external suppliers |
| `stock-transfer` | sourceStockRoom, stockRoom, reason | stockRoom, sourceStockRoom | Internal transfers between stock rooms |
| `stock-adjustment` | stockRoom, reason | stockRoom | Manual stock corrections |
| `stock-return` | supplier, stockRoom, reason | stockRoom, supplier | Returns to suppliers |

### Field Configuration Properties

Each field in `TRANSACTION_FIELDS_CONFIG` can be customized:

```typescript
{
  input: {
    visible: boolean,           // Show/hide field
    validate: string,           // VeeValidate rules
    props: {
      disabled: boolean,        // Enable/disable input
      placeholder: string,      // Input placeholder
      // ... component-specific props
    }
  }
}
```

---

## Best Practices

### ✅ Do's

1. **Keep transformer functions focused** - One transaction type per function
2. **Type your model ref** - Use `ref<any>(null)` for proper TypeScript support
3. **Use reactive() for query objects** - Not `ref()` or `computed()`
4. **Watch with immediate: true** - Ensures initial query is set
5. **Clear reactive objects before mutation** - Prevent stale properties
6. **Document your transformer** - Add JSDoc comments explaining customizations

### ❌ Don'ts

1. **Don't use computed refs for queries** - They don't unwrap during spreading
2. **Don't create useServiceList inside computed** - Violates composition API rules
3. **Don't modify TransactionForm.vue for specific types** - Use transformers instead
4. **Don't forget to pass model updates** - Use `@update:transaction="model = $event"`
5. **Don't hardcode options** - Use composables like `useInventorySupplierListProps()`

---

## Troubleshooting

### Products Don't Refetch When StockRoom Changes

**Symptom:** Selecting a stock room doesn't filter the products list.

**Diagnosis:**
```typescript
// Check console for these logs:
// ✅ Model changes detected
// ✅ Query updates
// ❌ But no API refetch
```

**Solution:** Ensure you're using `reactive()` not `computed()`:

```typescript
// ❌ Wrong
const query = computed(() => ({ stockRoom: model.value?.stockRoom }));

// ✅ Correct
const query = reactive<any>({});
watch(() => model.value?.stockRoom, (stockRoom) => {
  Object.keys(query).forEach(key => delete query[key]);
  if (stockRoom) query.stockRoom = stockRoom;
}, { immediate: true });
```

### Fields Not Showing/Hiding Correctly

**Symptom:** Fields remain visible/hidden despite transformer logic.

**Diagnosis:** Check if transformer is being called:

```typescript
const transformFieldConfig = (config, type, transaction) => {
  console.log('Transformer called:', { type, transaction });
  // ... your logic
  return config; // ← Make sure you return!
};
```

**Common Issues:**
- Forgot to return modified config
- Not passing `:transform-field-config` prop
- Modifying wrong field path (check `config.properties.fieldName.input.visible`)

### TypeScript Errors on Model

**Symptom:** `Property 'stockRoom' does not exist on type 'never'`

**Solution:** Type your ref properly:

```typescript
// ❌ Wrong
const model = ref(null);  // TypeScript infers Ref<null>

// ✅ Correct
const model = ref<any>(null);  // Explicitly typed
```

### Supplier Field Shows Empty Chip or Only ID

**Symptom:** When editing a transaction, the supplier field shows:
- An empty chip (no text, just a gray box)
- Only the supplier ID instead of the name
- Field completely disappears

**Root Cause:** The supplier data comes from the API in different formats:
1. **Unpopulated**: Just a string ID `"6891a1034ed9637c3e326e5b"`
2. **Populated**: Full object in `$populated.supplier` with `{ id, name, email, ... }`
3. **Empty object**: `{}` when supplier exists but wasn't properly populated

**Solution:** Update `fromRawTransaction` in `@apps/mycure/src/composables/inventory.transactions.ts` to handle all three cases:

```typescript
export function fromRawTransaction(data: any) {
  const obj: any = fromRawData(
    [
      // ... other fields
      [
        'supplier',
        undefined,
        (supplier: any, rawData: any) => {
          // Check if $populated.supplier exists (full object with name, email, etc.)
          if (rawData?.$populated?.supplier) {
            return fromRawOrganization(rawData.$populated.supplier);
          }

          // Handle null/undefined - no supplier selected
          if (!supplier) {
            return undefined;
          }

          // Handle string ID (unpopulated reference)
          if (typeof supplier === 'string') {
            return { id: supplier };  // Minimal object for select to work
          }

          // Handle populated object
          if (supplier.id) {
            return fromRawOrganization(supplier);
          }

          // Handle invalid/empty object - return undefined
          return undefined;
        },
      ],
      // ... other fields
    ],
    data,
  );
  return obj;
}
```

**Why This Works:**
1. **Checks `$populated.supplier` first** - Gets full supplier object with name
2. **Handles string ID** - Converts to `{ id }` for AutoForm select compatibility
3. **Validates object** - Returns `undefined` for empty objects to show empty state
4. **Transforms properly** - Uses `fromRawOrganization` for full objects

**Expected Behavior After Fix:**
- ✅ Shows supplier name when data is populated
- ✅ Shows empty field when no supplier (not empty chip)
- ✅ Handles unpopulated references gracefully

---

## Additional Resources

- [TransactionForm Component Source](../../packages/ui/src/components/inventory/transaction/TransactionForm.vue)
- [Field Configuration Constants](../../packages/ui/src/components/inventory/transaction/constants.ts)
- [TypeScript Type Definitions](../../packages/ui/src/components/inventory/transaction/types.ts)
- [Vue Reactivity Fundamentals](https://vuejs.org/guide/essentials/reactivity-fundamentals.html)
- [Composition API Guide](https://vuejs.org/guide/extras/composition-api-faq.html)

---

## Changelog

| Date | Version | Changes |
|------|---------|---------|
| Oct 2024 | 1.1 | Added Quantity Validation System section documenting three validator types (adjustment, dispense, basic) with transaction-type-specific validation rules |
| Oct 2024 | 1.0 | Initial documentation - Transform field config pattern and reactive query implementation for PurchaseOrders.vue |

---

**Maintained by:** MYCURE Development Team
**Questions?** Refer to existing implementations in `@apps/mycure/src/pages/inventory/`
