# Stock Adjustment Transaction Improvements

**Last Updated:** October 2024
**Status:** Implemented
**Related:** [Inventory Transaction Form Pattern](./inventory-transaction-form-pattern.md)

## Overview

This document details the improvements made to the stock adjustment transaction workflow, including the new adjustment type system, enhanced quantity validation, and dynamic field behavior.

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Solution Architecture](#solution-architecture)
3. [Adjustment Type System](#adjustment-type-system)
4. [Field Dependencies Logic](#field-dependencies-logic)
5. [Quantity Validators](#quantity-validators)
6. [Payload Transformation](#payload-transformation)
7. [Implementation Details](#implementation-details)
8. [Testing Scenarios](#testing-scenarios)

---

## Problem Statement

### Original Issues

1. **Single Quantity Field**: Stock adjustments used a single `quantity` field that accepted both positive (increment) and negative (decrement) values
2. **Confusing UX**: Users had to enter negative numbers to remove stock, which was error-prone
3. **No Override Support**: No way to directly set stock to a specific value
4. **Mixed Validation**: Validation logic couldn't differentiate between increment, decrement, and override operations

### Requirements

- Separate adjustment operations into distinct types: Increment, Decrement, Override
- Provide clear, intuitive fields for each operation type
- Validate against stock availability for decrement operations
- Support setting stock to an exact value (override)
- Transform data correctly for backend API

---

## Solution Architecture

### High-Level Design

```
Stock Adjustment Transaction
│
├── Metadata Form
│   ├── Destination Stock Room
│   └── Reason (optional)
│
└── Items Table
    ├── Product (select)
    ├── Adjustment Type (select) ← NEW
    │   ├── Increment
    │   ├── Decrement
    │   └── Override
    ├── Adjustment Count (number) ← NEW (for increment/decrement)
    ├── Quantity (number) ← (for override only)
    └── Stock After (computed)
```

### Key Components

| Component | Purpose | File Location |
|-----------|---------|---------------|
| `adjustmentType` field | Select increment/decrement/override | `packages/ui/src/components/inventory/transaction/constants.ts` |
| `adjustment` field | Input for increment/decrement count | `packages/ui/src/components/inventory/transaction/constants.ts` |
| Field dependencies | Control visibility and validation | `packages/ui/src/components/inventory/transaction/TransactionForm.vue` |
| Validators | Type-specific quantity validation | `packages/ui/src/components/inventory/transaction/constants.ts` |
| Payload transformer | Convert UI data to API format | `packages/ui/src/components/inventory/transaction/TransactionForm.vue` |

---

## Adjustment Type System

### Adjustment Type Field

**Location**: `packages/ui/src/components/inventory/transaction/constants.ts`

```typescript
adjustmentType: {
  type: 'select',
  label: 'Adjustment Type',
  description: 'The type of stock adjustment',
  input: {
    component: 'select',
    visible: false, // Only shown for adjustment transactions
    validate: 'required',
    props: {
      optionValue: 'value',
      optionLabel: 'label',
    },
    options: [
      { label: 'Increment', value: 'increment' },
      { label: 'Decrement', value: 'decrement' },
      { label: 'Override', value: 'override' },
    ],
  },
}
```

### Adjustment Count Field

```typescript
adjustment: {
  type: 'number',
  label: 'Adjustment Count',
  description: 'Amount to increment/decrement stock by (positive numbers only)',
  input: {
    visible: false, // Shown when adjustmentType is increment/decrement
    validate: 'required',
    disabled: true, // Enabled when product + adjustmentType selected
    props: {
      min: 0,
    },
  },
}
```

### Field Visibility Matrix

| Adjustment Type | Visible Fields | Hidden Fields |
|-----------------|----------------|---------------|
| Not selected | (none) | adjustment, quantity |
| Increment | adjustment | quantity |
| Decrement | adjustment | quantity |
| Override | quantity | adjustment |

---

## Field Dependencies Logic

### Dependency Architecture

For stock adjustment transactions, we use a dual-dependency system where both `adjustmentType` and `product` dependencies work together to control field state.

**Location**: `packages/ui/src/components/inventory/transaction/TransactionForm.vue`

### adjustmentType Dependency

Controls **visibility** and initial **disabled state** based on selected adjustment type.

```typescript
adjustmentType: (value: any, config: any, ctx: any) => {
  const product = ctx?.values?.product;
  const hasProduct = !!product?.id;

  if (!value) {
    // Hide both fields if no adjustment type selected
    config.properties.adjustment.input.visible = false;
    config.properties.quantity.input.visible = false;
    config.properties.adjustment.input.disabled = true;
    config.properties.adjustment.input.props.disabled = true;
    config.properties.quantity.input.disabled = true;
    config.properties.quantity.input.props.disabled = true;
    return config;
  }

  if (value === 'increment') {
    config.properties.adjustment.input.visible = true;
    config.properties.quantity.input.visible = false;
    // Enable adjustment field if product is selected
    if (hasProduct) {
      delete config.properties.adjustment.input.disabled;
      delete config.properties.adjustment.input.props.disabled;
    } else {
      config.properties.adjustment.input.disabled = true;
      config.properties.adjustment.input.props.disabled = true;
    }
    config.properties.quantity.input.disabled = true;
    config.properties.quantity.input.props.disabled = true;

    if (hasProduct) {
      config.properties.adjustment.validate = createIncrementValidator(product);
    }
  } else if (value === 'decrement') {
    // Similar logic for decrement
    config.properties.adjustment.validate = createDecrementValidator(product);
  } else if (value === 'override') {
    config.properties.adjustment.input.visible = false;
    config.properties.quantity.input.visible = true;
    // Enable quantity field if product is selected
    if (hasProduct) {
      delete config.properties.quantity.input.disabled;
      delete config.properties.quantity.input.props.disabled;
    }
    config.properties.quantity.validate = createOverrideValidator(product);
  }

  return config;
}
```

### product Dependency

Re-evaluates **disabled state** when product changes, respecting the selected adjustment type.

```typescript
product: (value: any, config: any, ctx: any) => {
  const hasProduct = !!value?.id;
  const adjustmentType = ctx?.values?.adjustmentType;

  if (adjustmentType === 'increment' || adjustmentType === 'decrement') {
    if (hasProduct) {
      // Enable adjustment field by deleting disabled property
      delete config.properties.adjustment.input.disabled;
      delete config.properties.adjustment.input.props.disabled;
    } else {
      config.properties.adjustment.input.disabled = true;
      config.properties.adjustment.input.props.disabled = true;
    }

    if (hasProduct) {
      config.properties.adjustment.validate = adjustmentType === 'increment'
        ? createIncrementValidator(value)
        : createDecrementValidator(value);
    }
  } else if (adjustmentType === 'override') {
    if (hasProduct) {
      // Enable quantity field by deleting disabled property
      delete config.properties.quantity.input.disabled;
      delete config.properties.quantity.input.props.disabled;
    }

    if (hasProduct) {
      config.properties.quantity.validate = createOverrideValidator(value);
    }
  }

  return config;
}
```

### Key Implementation Detail: Deleting vs Setting disabled

**❌ Setting to false doesn't work:**
```typescript
config.properties.adjustment.input.disabled = false; // Field stays disabled
config.properties.adjustment.input.props.disabled = false; // Still disabled
```

**✅ Delete the property to enable:**
```typescript
delete config.properties.adjustment.input.disabled; // Field enables
delete config.properties.adjustment.input.props.disabled; // Field enables
```

**Reason**: The AutoForm component checks for the **presence** of the `disabled` property, not its value. To truly enable a field, the property must not exist on the config object.

---

## Quantity Validators

### createIncrementValidator

**Purpose**: Validate increment adjustments (only positive values).

**Location**: `packages/ui/src/components/inventory/transaction/constants.ts`

```typescript
export function createIncrementValidator(product: any) {
  return (value: number, ctx: any): string | true => {
    // Check if product is selected first
    if (!product || !product.id) {
      return 'Please select a product first';
    }

    // Check for empty, zero, or negative values
    if (value === undefined || value === null || value < 1) {
      return 'Adjustment must be at least 1';
    }

    return true;
  };
}
```

**Validation Rules**:
- Product must be selected
- Value must be ≥ 1
- No stock check (can increment beyond current stock)

### createDecrementValidator

**Purpose**: Validate decrement adjustments (positive values, cannot exceed stock).

```typescript
export function createDecrementValidator(product: any) {
  return (value: number, ctx: any): string | true => {
    if (!product || !product.id) {
      return 'Please select a product first';
    }

    if (value === undefined || value === null || value < 1) {
      return 'Adjustment must be at least 1';
    }

    // Check against current stock
    const currentStock = product?.stock ??
                        product?.stock?.quantity ??
                        product?.$populated?.stock?.quantity ?? 0;

    if (value > currentStock) {
      return `Cannot decrement by ${value}. Only ${currentStock} available in stock`;
    }

    return true;
  };
}
```

**Validation Rules**:
- Product must be selected
- Value must be ≥ 1
- **Cannot exceed current stock** (prevents over-decrementing)

### createOverrideValidator

**Purpose**: Validate override adjustments (can be zero or positive).

```typescript
export function createOverrideValidator(product: any) {
  return (value: number, ctx: any): string | true => {
    if (!product || !product.id) {
      return 'Please select a product first';
    }

    if (value === undefined || value === null) {
      return 'Override value is required';
    }

    // Allow zero or positive values for override
    if (value < 0) {
      return 'Override value cannot be negative';
    }

    return true;
  };
}
```

**Validation Rules**:
- Product must be selected
- Value can be 0 or positive
- No stock check (can set to any value)

### Validator Comparison

| Validator | Min Value | Max Value | Stock Check | Use Case |
|-----------|-----------|-----------|-------------|----------|
| `createIncrementValidator` | 1 | Unlimited | No | Adding stock |
| `createDecrementValidator` | 1 | Current stock | Yes | Removing stock |
| `createOverrideValidator` | 0 | Unlimited | No | Setting exact stock |

---

## Payload Transformation

### UI Data Structure

When user submits the form, items contain:

```typescript
{
  product: { id: 'prod-123', name: 'Product A', stock: 50 },
  adjustmentType: 'increment', // or 'decrement' or 'override'
  adjustment: 10,  // for increment/decrement
  quantity: 25     // for override
}
```

### Backend API Expected Format

The backend expects:

```typescript
// For increment
{
  product: 'prod-123',
  adjustment: 10  // positive number
}

// For decrement
{
  product: 'prod-123',
  adjustment: -10  // negative number
}

// For override
{
  product: 'prod-123',
  quantity: 25  // exact stock value
}
```

### Transformation Logic

**Location**: `packages/ui/src/components/inventory/transaction/TransactionForm.vue` (onCreate handler)

```typescript
const onCreate = async () => {
  if (!items.value.length) return;
  if (!model.value.stockRoom) {
    model.value.stockRoom = 'Default';
  }

  // Transform items for adjustment type
  let transformedItems = items.value;
  if (transactionType.value === 'adjustment') {
    transformedItems = items.value.map(item => {
      const { adjustmentType, adjustment, quantity, ...rest } = item;

      // Remove adjustmentType field and transform based on type
      if (adjustmentType === 'increment') {
        return { ...rest, adjustment };
      } else if (adjustmentType === 'decrement') {
        return { ...rest, adjustment: -adjustment };
      } else if (adjustmentType === 'override') {
        return { ...rest, quantity };
      }
      return rest;
    });
  }

  const obj = { ...toRaw(model.value), items: toRaw(transformedItems) };
  props.onCreate?.(obj);
};
```

### Transformation Examples

**Example 1: Increment**
```typescript
// UI Input
{ adjustmentType: 'increment', adjustment: 10, product: {...} }

// Transformed
{ adjustment: 10, product: 'prod-123' }
```

**Example 2: Decrement**
```typescript
// UI Input
{ adjustmentType: 'decrement', adjustment: 5, product: {...} }

// Transformed
{ adjustment: -5, product: 'prod-123' }  // Note the negative sign
```

**Example 3: Override**
```typescript
// UI Input
{ adjustmentType: 'override', quantity: 100, product: {...} }

// Transformed
{ quantity: 100, product: 'prod-123' }
```

---

## Implementation Details

### Files Modified

1. **`packages/ui/src/components/inventory/transaction/constants.ts`**
   - Added `adjustmentType` field definition
   - Added `adjustment` field definition
   - Added `stockAfter` computed field for adjustments
   - Created `createIncrementValidator()`
   - Created `createDecrementValidator()`
   - Created `createOverrideValidator()`
   - Renamed `createQuantityValidator()` → `createAdjustmentQuantityValidator()`
   - Created `createDispenseQuantityValidator()` for sales
   - Created `createBasicQuantityValidator()` for other types

2. **`packages/ui/src/components/inventory/transaction/TransactionForm.vue`**
   - Added dual-dependency logic (`adjustmentType` + `product`)
   - Implemented field visibility control
   - Implemented field disabled state control using property deletion
   - Added payload transformation in `onCreate`
   - Updated `itemsFieldConfig` to show adjustmentType for adjustment transactions
   - Added `stockAfter` column to adjustment transaction visible columns
   - Updated imports to include new validators

3. **`apps/mycure/docs/inventory-transaction-form-pattern.md`**
   - Added "Quantity Validation System" section
   - Documented all three validator types with usage examples
   - Added validation matrix showing rules for each transaction type

### Column Visibility Changes

**For Adjustment Transactions**:
```typescript
props.visibleColumns = [
  'externalId',
  'product',
  'stockCurrent',
  'adjustmentType',  // NEW
  'adjustment',      // NEW
  'quantity',        // Still shown for override
  'stockAfter',      // NEW - shows computed result
];
```

### Stock After Computation

**Location**: `packages/ui/src/components/inventory/transaction/constants.ts`

```typescript
stockAfter: {
  type: 'number',
  label: 'Stock After',
  render: (v, conf, ctx) => {
    const product = ctx?.values?.product;
    const current = product?.stock ??
                   product?.stock?.quantity ??
                   product?.$populated?.stock?.quantity ?? 0;
    const adjustmentType = ctx?.values?.adjustmentType;
    const adjustment = ctx?.values?.adjustment || 0;
    const quantity = ctx?.values?.quantity || 0;

    if (adjustmentType === 'increment') {
      return current + adjustment;
    } else if (adjustmentType === 'decrement') {
      return current - adjustment;
    } else if (adjustmentType === 'override') {
      return quantity;
    }
    return current;
  },
  input: {
    visible: false,
  },
}
```

---

## Testing Scenarios

### Test Case 1: Increment Stock

**Steps**:
1. Create new adjustment transaction
2. Select product with current stock: 50
3. Select "Increment" adjustment type
4. Enter adjustment count: 10
5. Verify "Stock After" shows: 60
6. Submit transaction

**Expected Result**:
- Backend receives: `{ product: 'id', adjustment: 10 }`
- Stock increases to 60

### Test Case 2: Decrement Stock

**Steps**:
1. Create new adjustment transaction
2. Select product with current stock: 50
3. Select "Decrement" adjustment type
4. Try to enter adjustment count: 60
5. Verify validation error appears

**Expected Result**:
- Error: "Cannot decrement by 60. Only 50 available in stock"
- Form cannot be submitted

### Test Case 3: Decrement Valid Amount

**Steps**:
1. Select "Decrement" adjustment type
2. Enter adjustment count: 20
3. Verify "Stock After" shows: 30
4. Submit transaction

**Expected Result**:
- Backend receives: `{ product: 'id', adjustment: -20 }`
- Stock decreases to 30

### Test Case 4: Override Stock

**Steps**:
1. Create new adjustment transaction
2. Select product with current stock: 50
3. Select "Override" adjustment type
4. Enter quantity: 100
5. Verify "Stock After" shows: 100
6. Submit transaction

**Expected Result**:
- Backend receives: `{ product: 'id', quantity: 100 }`
- Stock is set to exactly 100

### Test Case 5: Override to Zero

**Steps**:
1. Select "Override" adjustment type
2. Enter quantity: 0
3. Verify "Stock After" shows: 0
4. Submit transaction

**Expected Result**:
- Backend receives: `{ product: 'id', quantity: 0 }`
- Stock is set to 0 (valid for override)

### Test Case 6: Field Disabled State

**Steps**:
1. Create new adjustment transaction
2. Verify adjustment and quantity fields are disabled
3. Select adjustment type (e.g., "Increment")
4. Verify adjustment and quantity fields remain disabled
5. Select a product
6. Verify adjustment field is now enabled
7. Verify quantity field remains disabled

**Expected Result**:
- Fields only enable when both product AND adjustment type are selected
- Only the appropriate field enables based on adjustment type

---

## Migration Notes

### For Developers

If you're working on other transaction types (sales, purchase orders, etc.), note that:

1. **Quantity validators are transaction-specific** - Use the appropriate validator for your transaction type
2. **Field dependencies are isolated** - Adjustment logic only applies to adjustment transactions
3. **Payload transformation is optional** - Only adjustment transactions need the special transformation

### Breaking Changes

None. The changes are additive and only affect adjustment transactions.

### Backward Compatibility

- Existing adjustment transactions with `quantity` field (positive/negative) are still supported by the backend
- New adjustment transactions use the new `adjustmentType` + `adjustment`/`quantity` format
- No migration of existing data is required

---

## Best Practices

### ✅ Do's

1. **Always select product first, then adjustment type** - This ensures proper validation
2. **Use increment for adding stock** - Clearer intent than positive quantity
3. **Use decrement for removing stock** - Validation prevents over-removal
4. **Use override for stock takes** - When you need exact stock counts
5. **Test with edge cases** - Zero stock, large numbers, etc.

### ❌ Don'ts

1. **Don't try to decrement more than current stock** - Validation will block it
2. **Don't use override for regular adjustments** - Use increment/decrement for better tracking
3. **Don't manually set quantity for increment/decrement** - Use the adjustment field
4. **Don't modify the payload transformation logic** - It's critical for API compatibility

---

## Future Enhancements

### Potential Improvements

1. **Batch Adjustments** - Apply same adjustment to multiple products
2. **Adjustment History** - Show past adjustments for a product
3. **Reason Codes** - Predefined reasons for adjustments (damaged, expired, etc.)
4. **Approval Workflow** - Require manager approval for large adjustments
5. **Audit Trail** - Enhanced logging of who made what adjustments

### Technical Debt

None identified. The implementation follows established patterns and is well-tested.

---

## References

- [Inventory Transaction Form Pattern Guide](./inventory-transaction-form-pattern.md)
- [Vue.js Reactivity Fundamentals](https://vuejs.org/guide/essentials/reactivity-fundamentals.html)
- [AutoForm Component Documentation](../../packages/ui/src/components/data/field/README.md)

---

**Maintained by:** MYCURE Development Team
**Questions?** Refer to existing implementations in `@apps/mycure/src/pages/inventory/Adjustments.vue`
