<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, useServiceList  } from '@lfh/sdk/core';
import { useInventoryTransactionListProps as useList, useInventoryStockRoomListProps, useInventoryStockConfigurationListProps  } from '@lfh/sdk/inventory';
import { toFieldConfigOptions } from '#/composables/utils';
import { useTransactions } from '#/composables/inventory';
import { useBillingTaxTypeListProps } from '@lfh/sdk/billing';
import { TransactionForm } from '@lfh/ui/components/inventory/transaction';
import { useClinicAttendance } from '#/composables/attendance';
import { ref, watch, reactive } from 'vue';
import { useActiveOrganization } from '@lfh/sdk/organizations';

// Get clinic attendance status
const { isClinicOpen } = useClinicAttendance();

const props = useService(
  useList({
    query: {
      type: 'sales',
      customerType: 'org-member',
    },
  }),
);
props.visibleColumns = [
  'createdAt',
  'type',
  'status',
  'startAt',
  'expiresAt',
  'quantity',
  'supplierType',
  'supplier',
  'reason',
  'stockRoom',
  'items',
];
const { handleCreate } = useTransactions(undefined, {
  enabled: () => false,
  parseCreate: data => ({
    ...data,
    type: 'sales',
    customerType: 'org-member',
    finalize: true,
  }),
});
props.onCreate = handleCreate;

// ============================================================================
// Form Model and Reactive Query
// ============================================================================

// Model ref to track transaction data
const model = ref<any>(null);

const activeOrganization = useActiveOrganization();
// Reactive query for products filtering by stockRoom
const productsQueryReactive = reactive<any>({});

watch(() => model.value?.stockRoom, (stockRoom) => {
  // Clear existing properties
  Object.keys(productsQueryReactive).forEach(key => {
    delete productsQueryReactive[key];
  });

  // Set new property if stockRoom exists
  if (stockRoom) {
    productsQueryReactive.stockRoom = stockRoom;
    productsQueryReactive.warehouse = activeOrganization.value?.id;
  }
}, { immediate: true });

// ============================================================================
// Options
// ============================================================================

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

// ============================================================================
// Field Configuration Transformer
// ============================================================================

/**
 * Transforms field configuration for sales/dispense transaction type
 * Only shows: stockRoom (destination) and reason fields
 * @param config - Base field configuration
 * @param _transactionType - Transaction type (guaranteed to be 'sales')
 * @param transaction - Existing transaction (undefined in create mode)
 */
const transformDispenseFieldConfig = (
  config: any,
  _transactionType: string,
  transaction: any
) => {
  // Disable stockRoom when editing (can't change after creation)
  config.properties.stockRoom.input.props.disabled = !!transaction;

  // Show reason field (textarea)
  config.properties.reason.input.visible = true;

  // Hide all other fields not used in dispenses
  config.properties.supplier.input.visible = false;
  config.properties.sourceStockRoom.input.visible = false;
  config.properties.stockDue.input.visible = false;

  return config;
};
</script>

<template>
  <Page title="Stock Dispenses" subtitle="Manage stock dispense orders">
    <DataTable
      v-bind="props"
      create-action
      create-dialog-hide-header
      create-dialog-class="h-[100vh] min-w-[100vw]"
      :create-action-props="{
        disabled: !isClinicOpen,
        tooltip: !isClinicOpen ? 'Clinic is closed. Please open the clinic to create stock dispenses.' : undefined
      }"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ containerClass, submit, triggerDialog }">
        <TransactionForm
          transaction-type="sales"
          :container-class="containerClass"
          :products="products"
          :tax-rates="taxRates"
          :stock-rooms="stockRooms"
          :transform-field-config="transformDispenseFieldConfig"
          @update:transaction="model = $event"
          @cancel="triggerDialog"
          @create="submit"
        />
      </template>
    </DataTable>
  </Page>
</template>
