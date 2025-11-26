# Inventory Trackers Implementation

**Date**: 2025-11-07
**Status**: Implemented
**Author**: Claude Code

## Overview

This document describes the implementation of automatic inventory tracker creation during inventory receiving workflows. Inventory trackers enable batch/lot tracking and expiration date management for medical inventory items.

**Applies to:**
- ✅ Purchase Orders (`/inventory/purchase-orders`) - Receiving from external suppliers
- ✅ Stock Requests (`/inventory/stock-requests`) - Receiving from other branches/stock rooms
- ✅ Any workflow using `useTransactions().handleReceive()`

**Key Benefit**: Implementation in the shared `useTransactions()` composable means all receiving workflows automatically support tracker creation without additional code changes.

## Problem Statement

The system needed to automatically create inventory trackers when receiving items that include:
- **Tracking IDs** (batch numbers, lot numbers, control numbers)
- **Expiration dates** (for items with shelf life)

This enables:
- Batch/lot tracking for compliance and recall management
- Expiration date monitoring and alerts
- Granular inventory management at the batch level
- Traceability for medical and pharmaceutical products

## Solution Architecture

### Components Created

1. **New Composable**: `apps/mycure/src/composables/inventory.trackers.ts`
   - `useInventoryTrackers()` - Main composable for CRUD operations
   - `fromRawTracker()` - Transform API data to frontend format
   - `toRawTracker()` - Transform frontend data to API format

2. **Modified**: `apps/mycure/src/composables/inventory.transactions.ts`
   - Enhanced `handleReceive()` function to create trackers automatically
   - **This single change enables tracker creation across all pages that use this composable**

3. **Export**: `apps/mycure/src/composables/inventory.ts`
   - Added export for `inventory.trackers` module

### Automatic Coverage

Both **PurchaseOrders.vue** and **StockRequests.vue** use the shared `useTransactions()` composable:

```typescript
// Both pages import and use the same composable
const { handleReceive } = useTransactions(...);

// PurchaseOrders.vue (line 266-268)
@receive-items="handleReceive(fromRawTransaction(item.raw), $event).then(() => triggerDialog())"

// StockRequests.vue (line 266-268)
@receive-items="handleReceive(fromRawTransaction(item.raw), $event).then(() => triggerDialog())"
```

**Result**: One implementation → Multiple pages benefit automatically 🎉

### API Endpoint

**POST /inventory-trackers**

Required fields:
- `warehouse` - Organization/branch ID
- `sku` - Product variant ID

Optional fields:
- `externalId` - Batch/lot/tracking number
- `stockRoom` - Stock room name
- `quantity` - Quantity being tracked
- `expiresAt` - Expiration date (ISO 8601 timestamp)
- `parent` - Parent tracker ID (for linking consumed batches)

**Note**: The `status` field is automatically set by the backend and should NOT be included in create requests.

## Implementation Details

### Tracker Creation Logic

**Location**: `apps/mycure/src/composables/inventory.transactions.ts:200-230`

The logic runs after a receiving transaction is successfully created:

```typescript
ds.handleReceive = async (transaction, items) => {
  // ... create receiving transaction ...

  // Create trackers for items with trackingId OR expiresAt
  for (const item of items) {
    if (item.trackingId || item.expiresAt) {
      const trackerData = {
        warehouse: activeOrganization.value?.id,
        sku: item.product?.id || item.sku,
        stockRoom: transaction.stockRoom,
        quantity: item.quantity,
        externalId: item.trackingId,
        expiresAt: item.expiresAt,
      };

      await sdk.create('inventory-trackers', trackerData);
    }
  }
};
```

### Detection Criteria

A tracker is created when an item has **either**:
- `trackingId` (string) - Batch/lot identifier
- `expiresAt` (date string) - Expiration date

**OR operator**: Items with only a tracking ID, only an expiration date, or both will trigger tracker creation.

### Field Mapping

| Frontend Field | API Field | Type | Description |
|----------------|-----------|------|-------------|
| `trackingId` | `externalId` | string | Batch/lot/control number |
| `expiresAt` | `expiresAt` | string (ISO 8601) | Expiration date |
| `product.id` / `sku` | `sku` | string | Product variant SKU |
| `quantity` | `quantity` | number | Tracked quantity |
| `transaction.stockRoom` | `stockRoom` | string | Destination stock room |
| `activeOrganization.id` | `warehouse` | string | Organization/branch ID |

### Data Types

**TransactionItem Interface** (`packages/ui/src/components/inventory/transaction/types.ts:10-38`):

```typescript
interface TransactionItem {
  product: ProductWithStock;
  quantity?: number;
  trackingId?: string;      // Maps to tracker.externalId
  expiresAt?: string;        // Maps to tracker.expiresAt
  receive?: number;          // Used during receiving workflow
  // ... other fields
}
```

## Debug Logging

Console logs are included for debugging and monitoring:

```typescript
console.info('🔍 [Trackers] Checking items for tracking:', items);
console.info('🔍 [Trackers] Item:', { product, sku, quantity, trackingId, expiresAt });
console.info('✅ [Trackers] Creating tracker:', trackerData);
console.info('✅ [Trackers] Successfully created tracker for SKU:', sku);
console.error('❌ [Trackers] Failed to create tracker:', error);
```

Filter browser console with `[Trackers]` to see tracker-specific logs.

## Usage Examples

### Example 1: Receiving Items with Batch Numbers

**Scenario**: Receiving pharmaceutical items with batch tracking

```typescript
// Transaction items during receiving
const items = [
  {
    product: { id: 'med-123', name: 'Amoxicillin 500mg' },
    quantity: 100,
    receive: 100,
    trackingId: 'BATCH-2025-001',  // ← Triggers tracker creation
    expiresAt: '2026-12-31'
  }
];

// Result: Creates inventory tracker with:
// - externalId: 'BATCH-2025-001'
// - sku: 'med-123'
// - quantity: 100
// - expiresAt: '2026-12-31'
```

### Example 2: Receiving Items with Only Expiration Date

**Scenario**: Receiving perishable items without explicit batch numbers

```typescript
const items = [
  {
    product: { id: 'supply-456', name: 'Surgical Gloves' },
    quantity: 50,
    receive: 50,
    expiresAt: '2026-06-30'  // ← Triggers tracker creation
    // No trackingId
  }
];

// Result: Creates inventory tracker with:
// - externalId: undefined
// - sku: 'supply-456'
// - quantity: 50
// - expiresAt: '2026-06-30'
```

### Example 3: Regular Items (No Tracking)

**Scenario**: Receiving items without batch or expiration tracking

```typescript
const items = [
  {
    product: { id: 'equip-789', name: 'Stethoscope' },
    quantity: 5,
    receive: 5
    // No trackingId or expiresAt
  }
];

// Result: No tracker created
```

## UI Integration

### TransactionForm Component

**Location**: `packages/ui/src/components/inventory/transaction/TransactionForm.vue`

The form includes fields for tracking information:

- `trackingId` field (line 363-369)
- `expiresAt` field (line 370-380)

These fields are configurable per transaction type and can be shown/hidden using the `transformFieldConfig` prop.

### Field Configuration

**Location**: `packages/ui/src/components/inventory/transaction/constants.ts:363-380`

```typescript
trackingId: {
  type: 'text',
  input: {
    visible: false,  // Hidden by default
    props: {},
  },
},
expiresAt: {
  type: 'date',
  label: 'Expiration Date',
  input: {
    component: 'input',
    visible: false,  // Hidden by default
    props: {
      type: 'date',
    },
  },
},
```

**To enable these fields**, modify the `transformFieldConfig` function in your page component:

```typescript
const transformFieldConfig = (config, transactionType, transaction) => {
  // Enable tracking fields for purchase orders
  if (transactionType === 'purchase-order') {
    config.properties.trackingId.input.visible = true;
    config.properties.expiresAt.input.visible = true;
  }
  return config;
};
```

## Implementation in Other Pages

To implement tracker creation in other inventory workflows (transfers, adjustments, etc.):

### Step 1: Import the composable

```typescript
import { useInventoryTrackers } from '#/composables/inventory';
```

### Step 2: Add tracker creation logic

```typescript
const handleTransfer = async (transaction, items) => {
  // ... create transfer transaction ...

  // Create trackers
  for (const item of items) {
    if (item.trackingId || item.expiresAt) {
      await sdk.create('inventory-trackers', {
        warehouse: activeOrganization.value?.id,
        sku: item.product?.id,
        stockRoom: transaction.destinationStockRoom,
        quantity: item.quantity,
        externalId: item.trackingId,
        expiresAt: item.expiresAt,
      });
    }
  }
};
```

### Step 3: Enable UI fields

Update your `transformFieldConfig` to show tracking fields:

```typescript
config.properties.trackingId.input.visible = true;
config.properties.expiresAt.input.visible = true;
```

## Testing

### Manual Testing Steps

#### Option A: Purchase Orders

1. **Create a Purchase Order**
   - Navigate to **Inventory → Purchase Orders**
   - Create new purchase order
   - Add items with tracking ID and/or expiration date

2. **Receive Items**
   - Edit the purchase order
   - Enter quantities in "To Receive" column
   - Include `trackingId` and/or `expiresAt` values
   - Click "Receive Items"

3. **Verify Tracker Creation**
   - Check browser console for `[Trackers]` logs
   - Verify API call to `POST /inventory-trackers`
   - Confirm tracker appears in inventory trackers list

#### Option B: Stock Requests

1. **Create a Stock Request**
   - Navigate to **Inventory → My Requests** (Stock Requests)
   - Create new stock request from another branch/stock room
   - Add items with tracking ID and/or expiration date

2. **Receive Items**
   - Edit the stock request
   - Enter quantities in "To Receive" column
   - Include `trackingId` and/or `expiresAt` values
   - Click "Receive Items"

3. **Verify Tracker Creation**
   - Check browser console for `[Trackers]` logs
   - Verify API call to `POST /inventory-trackers`
   - Confirm tracker appears in inventory trackers list

**Note**: Both workflows use the same underlying logic, so tracker creation behavior is identical.

### Debug Console Output

Expected console output during successful tracker creation:

```
🔍 [Trackers] Checking items for tracking: [{...}]
🔍 [Trackers] Item: { product: {...}, sku: 'med-123', quantity: 100, trackingId: 'BATCH-001', expiresAt: '2026-12-31' }
✅ [Trackers] Creating tracker: { warehouse: 'org-456', sku: 'med-123', stockRoom: 'Pharmacy', quantity: 100, externalId: 'BATCH-001', expiresAt: '2026-12-31' }
✅ [Trackers] Successfully created tracker for SKU: med-123
```

## Error Handling

The implementation includes try-catch error handling:

```typescript
try {
  await sdk.create('inventory-trackers', trackerData);
  console.info('✅ [Trackers] Successfully created tracker for SKU:', trackerData.sku);
} catch (error) {
  console.error('❌ [Trackers] Failed to create tracker:', error);
}
```

**Errors are logged but do not block the receiving transaction**. This ensures that receiving can complete even if tracker creation fails.

### Common Error Scenarios

1. **Missing Required Fields**
   - Error: `warehouse` or `sku` is undefined
   - Check: Ensure `activeOrganization` is set and item has valid product ID

2. **Invalid Date Format**
   - Error: `expiresAt` format rejected by API
   - Check: Ensure date is in ISO 8601 format (e.g., '2026-12-31')

3. **Duplicate Trackers**
   - Error: Tracker with same `externalId` already exists
   - Check: Backend validation for duplicate external IDs

## Backend Integration

### Expected Backend Behavior

When a tracker is created, the backend should:

1. **Validate required fields** (`warehouse`, `sku`)
2. **Set status automatically** (e.g., 'active')
3. **Link to inventory stock** for the given SKU and stock room
4. **Enable expiration monitoring** if `expiresAt` is provided
5. **Support notification workflows** for expiring items

### API Response

Successful creation returns the tracker object:

```json
{
  "id": "tracker-789",
  "warehouse": "org-456",
  "sku": "med-123",
  "stockRoom": "Pharmacy",
  "quantity": 100,
  "externalId": "BATCH-2025-001",
  "expiresAt": 1735689600000,
  "status": "active",
  "createdAt": 1730966400000,
  "createdBy": "user-123"
}
```

## Future Enhancements

1. **Batch Quantity Validation**
   - Validate that sum of tracker quantities matches transaction quantity

2. **Parent Tracker Linking**
   - Implement `parent` field for tracking batch consumption/splits

3. **Tracker Consumption**
   - Link trackers when items are dispensed/sold (FIFO/FEFO)

4. **Expiration Alerts**
   - UI indicators for items approaching expiration

5. **Batch Search**
   - Search inventory by batch number across all products

6. **Audit Trail**
   - Complete batch movement history from receiving to consumption

## References

- **API Spec**: `apis/hapihub/src/inventory/paths/inventory_trackers.yaml`
- **Request Schema**: `apis/hapihub/src/inventory/components/schemas/CreateInventoryTrackerRequest.yaml`
- **Response Schema**: `apis/hapihub/src/inventory/components/schemas/InventoryTracker.yaml`
- **Frontend Types**: `packages/ui/src/components/inventory/transaction/types.ts`
- **Field Config**: `packages/ui/src/components/inventory/transaction/constants.ts`

## Related Documentation

- [Inventory Transaction Form Pattern](inventory-transaction-form-pattern.md)
- [Stock Adjustment Improvements](stock-adjustment-improvements.md)
- [Implementations Overview](implementations.md)
