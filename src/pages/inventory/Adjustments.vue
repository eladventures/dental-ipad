<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps, useServiceList  } from '@lfh/sdk/core';
import { useInventoryTransactionListProps as useListProps,
  useInventoryStockRoomListProps,
  useInventoryAdjustmentReasonListProps,
  useInventoryStockConfigurationListProps } from '@lfh/sdk/inventory';
import { toFieldConfigOptions } from '#/composables/utils';
import { useTransactions } from '#/composables/inventory';
import { useBillingTaxTypeListProps } from '@lfh/sdk/billing';
import { TransactionForm } from '@lfh/ui/components/inventory/transaction';
import { useClinicAttendance } from '#/composables/attendance';
import { ref, watch, reactive } from 'vue';
import { useActiveOrganization } from '@lfh/sdk/organizations';

// Get clinic attendance status
const { isClinicOpen } = useClinicAttendance();

// Get the base list props and add custom field
const listProps = useListProps({
  query: {
    type: 'adjustment',
  },
});

// Now pass the modified list props to useDataTableFromListProps
const props = useDataTableFromListProps(listProps);
props.visibleColumns = ['createdAt', 'reasonLimited', 'stockRoom', 'items'];

const { handleCreate } = useTransactions(undefined, {
  enabled: () => false,
  parseCreate: (data: any) => ({
    ...data,
    type: 'adjustment',
    finalize: true,
  }),
});
props.onCreate = handleCreate;

// ============================================================================
// Form Model and Options
// ============================================================================

const model = ref<any>(null);

const activeOrganization = useActiveOrganization();

// Reactive query for products filtering by stockRoom
const productsQueryReactive = reactive<any>({});

watch(() => model.value?.stockRoom, (stockRoom) => {
  Object.keys(productsQueryReactive).forEach(key => {
    delete productsQueryReactive[key];
  });
  if (stockRoom) {
    productsQueryReactive.stockRoom = stockRoom;
    productsQueryReactive.warehouse = activeOrganization.value?.id;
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

const taxRates = toFieldConfigOptions(useServiceList(useBillingTaxTypeListProps()), {
  select: v => ({ id: v.code, ...v }),
});
const stockRooms = toFieldConfigOptions(useServiceList(useInventoryStockRoomListProps()), {
  select: v => ({ id: v.name, name: v.name }),
});
const reasons = toFieldConfigOptions(useServiceList(useInventoryAdjustmentReasonListProps()), {
  select: v => ({ label: v.name, value: v.name }),
});

// ============================================================================
// Field Configuration Transformer
// ============================================================================

/**
 * Transforms field configuration for adjustment transaction type
 * @param config - Base field configuration
 * @param _transactionType - Transaction type (not needed here, guaranteed to be 'adjustment')
 * @param transaction - Existing transaction (undefined in create mode)
 */
const transformAdjustmentFieldConfig = (
  config: any,
  _transactionType: string,
  transaction: any
) => {
  // Disable stockRoom when editing (can't change after creation)
  config.properties.stockRoom.input.props.disabled = !!transaction;
  config.properties.stockRoom.label = 'Destination Stock Room';

  // Configure reason field - visible and use select component with reasons
  config.properties.reason.input.visible = true;
  config.properties.reason.input.props.disabled = !!transaction;
  config.properties.reason.input.description = 'The reason for the stock adjustment';
  config.properties.reason.input.component = 'textarea';

  // Hide fields not used in adjustments
  config.properties.supplier.input.visible = false;
  config.properties.sourceStockRoom.input.visible = false;
  config.properties.stockDue.input.visible = false;

  return config;
};
</script>

<template>
  <Page title="Stock Adjustments" subtitle="Manage stock adjustments">
    <DataTable
      v-bind="props"
      view-action
      create-action
      create-dialog-hide-header
      create-dialog-class="h-[100vh] min-w-[100vw]"
      :create-action-props="{
        disabled: !isClinicOpen,
        tooltip: !isClinicOpen ? 'Clinic is closed. Please open the clinic to create stock adjustments.' : undefined
      }"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #cell-adjustmentQuantity="{ value, item }">
        {{ item.itemsTotal }}
      </template>

      <template #create-form="{ containerClass, submit, triggerDialog }">
        <TransactionForm
          transaction-type="adjustment"
          :container-class="containerClass"
          :products="products"
          :tax-rates="taxRates"
          :stock-rooms="stockRooms"
          :reasons="reasons"
          :transform-field-config="transformAdjustmentFieldConfig"
          @update:transaction="model = $event"
          @cancel="triggerDialog"
          @create="submit"
        />
      </template>

      <template #view-form="{ item }">
        <div class="space-y-6 p-4">
          <!-- Metadata Section -->
          <div class="border-b pb-4">
            <h3 class="text-lg font-semibold mb-3">Adjustment Details</h3>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <span class="text-sm text-muted-foreground">Date Created:</span>
                <p class="font-medium">{{ new Date(item.createdAt).toLocaleString() }}</p>
              </div>
              <div>
                <span class="text-sm text-muted-foreground">Stock Room:</span>
                <p class="font-medium">{{ item.stockRoom?.name || item.stockRoom || 'N/A' }}</p>
              </div>
              <div class="col-span-2">
                <span class="text-sm text-muted-foreground">Reason:</span>
                <p class="font-medium">{{ item.reason || item.reasonLimited?.name || 'N/A' }}</p>
              </div>
            </div>
          </div>

          <!-- Items List Section -->
          <div>
            <h3 class="text-lg font-semibold mb-3">Adjusted Items</h3>
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full">
                <thead class="bg-muted">
                  <tr>
                    <th class="text-left p-3 font-medium">Product</th>
                    <th class="text-center p-3 font-medium">Type</th>
                    <th class="text-right p-3 font-medium">Adjustment</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(adjustmentItem, index) in item.items"
                    :key="index"
                    class="border-t"
                  >
                    <td class="p-3">{{ adjustmentItem.variant?.name || 'Unknown Product' }}</td>
                    <td class="p-3 text-center">
                      <span
                        class="inline-block px-2 py-1 rounded text-xs font-medium"
                        :class="{
                          'bg-blue-100 text-blue-800': adjustmentItem.type === 'override',
                          'bg-green-100 text-green-800': adjustmentItem.type === 'increment',
                          'bg-red-100 text-red-800': adjustmentItem.type === 'decrement'
                        }"
                      >
                        {{ adjustmentItem.type }}
                      </span>
                    </td>
                    <td class="p-3 text-right font-mono font-semibold">
                      <span
:class="{
                        'text-green-600': adjustmentItem.type === 'increment',
                        'text-red-600': adjustmentItem.type === 'decrement'
                      }">
                        {{ adjustmentItem.type === 'increment' ? '+' : adjustmentItem.type === 'decrement' ? '-' : '' }}{{ adjustmentItem.quantity }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </template>
    </DataTable>
  </Page>
</template>
