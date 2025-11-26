<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, useServiceList  } from '@lfh/sdk/core';
import { useInventoryTransactionListProps as useList, useInventoryStockRoomListProps, useInventoryStockConfigurationListProps  } from '@lfh/sdk/inventory';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { toFieldConfigOptions } from '#/composables/utils';
import { fromRawTransaction, useTransactions  } from '#/composables/inventory';
import { useActiveFacilityBranches, useActiveFacilityAllBranches } from '#/composables/facility';
import { useBillingTaxTypeListProps } from '@lfh/sdk/billing';
import { TransactionForm } from '@lfh/ui/components/inventory/transaction';
import { ref, computed, nextTick, watch, reactive } from 'vue';
import { PrintInventoryTransaction } from '@lfh/ui/components/inventory/print-inventory-transaction';
import { useRouter } from 'vue-router';
import { useClinicAttendance } from '#/composables/attendance';
import { Badge } from '@lfh/ui/components/ui/badge';

const router = useRouter();

// Get clinic attendance status
const { isClinicOpen } = useClinicAttendance();
const activeOrganization = useActiveOrganization();
const query = computed(() => ({
  type: 'purchase',
  supplierType: 'organization',
  warehouse: activeOrganization.value?.id,
}));
const props = useService(
  useList({
    includeRaw: true,
    query,
  }),
);
props.visibleColumns = [
  'createdAt',
  'status',
  'startAt',
  'expiresAt',
  'quantity',
  'supplier',
  'reason',
  'stockRoom',
];
const { handleCreate, handleReceive, handleFinalize, handleDelete } = useTransactions(undefined, {
  enabled: () => false,
  parseCreate: data => ({
    ...data,
    type: 'purchase',
    supplierType: 'organization',
    finalize: true,
  }),
});
props.onCreate = handleCreate;

// options
const model = ref<any>(null);

// Create a reactive query object for products filtering
const productsQueryReactive = reactive<any>({});

// Watch stockRoom and update the reactive query object
watch(() => model.value?.stockRoom, (stockRoom) => {
  // Clear the object and set new properties
  Object.keys(productsQueryReactive).forEach(key => delete productsQueryReactive[key]);
  if (stockRoom) {
    productsQueryReactive.stockRoom = stockRoom;
    productsQueryReactive.warehouse = activeOrganization.value?.id;
  }
}, { immediate: true });

// Products - filtered by selected stockRoom and warehouse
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
// meta
const stockRooms = toFieldConfigOptions(useServiceList(useInventoryStockRoomListProps()), {
  select: v => ({ id: v.name, name: v.name }),
});
// Get all branches in the organization tree (suppliers)
const suppliers = toFieldConfigOptions(useActiveFacilityAllBranches(undefined, { includeParentAndSiblings: true }));

// Field configuration transformer for stock-request transaction type
const transformStockRequestFieldConfig = (
  config: any,
  _transactionType: string,
  transaction: any
) => {
  // Configure stockRoom field (destination) - disable when editing
  config.properties.stockRoom.input.props.disabled = !!transaction;

  // Configure supplier field. The branch where the item is requested from
  config.properties.supplier.input.label = 'Supplier Branch';
  config.properties.supplier.input.description = 'The branch where the item is requested from. This can also be your own branch.';
  config.properties.supplier.input.props.disabled = !!transaction;
  config.properties.supplier.input.visible = true;

  // Configure reason field - show as textarea
  config.properties.reason.input.visible = true;
  config.properties.reason.input.props.disabled = !!transaction;

  // Hide fields not used in stock requests
  config.properties.sourceStockRoom.input.visible = false;
  config.properties.stockDue.input.visible = false;

  return config;
};

const printTransaction = ref(null);
const printMode = ref(false);

const onPrint = async (item: any) => {
  console.log('print.1');
  printTransaction.value = item;
  printMode.value = true;
  await nextTick();
  const style = document.createElement('style');
  style.textContent = `
    @media print {
      body {
        background-color: white !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      body * {
        visibility: hidden;
      }
      #print-area, #print-area * {
        visibility: visible;
      }
      #print-area {
        display: block !important;
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
        background-color: white !important;
      }
      #print-content {
        margin: 0 auto;
      }
    }
  `;
  const appended = document.head.appendChild(style);
  setTimeout(async () => {
    await window.print();
    appended.remove();
    printMode.value = false;
    printTransaction.value = null;

    // Redirect back to stock requests list
    router.push('/inventory/stock-requests');
  }, 1000);
};

// Helper function to convert status to start case
const formatStatusLabel = (status: string) => {
  if (!status) return '';
  // Handle special cases like "intransit" -> "In Transit"
  const specialCases: Record<string, string> = {
    intransit: 'In Transit',
  };
  if (specialCases[status]) return specialCases[status];
  // Otherwise capitalize first letter
  return status.charAt(0).toUpperCase() + status.slice(1);
};

// Helper function to get badge variant and style for status
const getStatusBadgeProps = (status: string) => {
  const statusMap: Record<string, { variant: any; class?: string; style?: any }> = {
    draft: { variant: 'secondary' },
    pending: { variant: 'outline', style: { borderColor: '#f59e0b', color: '#f59e0b' } },
    acknowledged: { variant: 'default', style: { backgroundColor: '#3b82f6', color: 'white' } },
    approved: { variant: 'default', style: { backgroundColor: '#8b5cf6', color: 'white' } },
    intransit: { variant: 'default', style: { backgroundColor: '#06b6d4', color: 'white' } },
    active: { variant: 'default', style: { backgroundColor: '#3b82f6', color: 'white' } },
    received: { variant: 'default', style: { backgroundColor: '#7fad33', color: 'white' } },
    rejected: { variant: 'destructive' },
    completed: { variant: 'default', style: { backgroundColor: '#7fad33', color: 'white' } },
  };
  return statusMap[status] || { variant: 'secondary' };
};
</script>

<template>
  <div v-if="printTransaction" id="print-area" :class="['print-wrapper', { hidden: !printMode }]">
    <div id="print-content">
      <PrintInventoryTransaction
        :items="printTransaction.items"
        :recipient="printTransaction.supplier"
        :stock-room="printTransaction.stockRoom"
        :transaction="printTransaction"
        :parent-transaction="printTransaction.parentTransaction"
        transaction-type="stock-request"
      />
    </div>
  </div>

  <Page 
    v-show="!printMode" 
    title="My Requests" 
    subtitle="Request inventory items from stock room to stock room or from other branches of your clinic"
    description="Create and manage stock requests sent to other stock rooms within your organization or to the parent clinic's warehouse. Use this to replenish inventory by requesting items from locations that have available stock."
  >
    <DataTable
      v-bind="props"
      create-action
      create-dialog-hide-header
      create-dialog-class="h-[100vh] min-w-[100vw]"
      edit-action
      edit-dialog-hide-header
      edit-dialog-class="h-[100vh] min-w-[100vw]"
      delete-action
      :create-action-props="{
        disabled: !isClinicOpen,
        tooltip: !isClinicOpen ? 'Clinic is closed. Please open the clinic to create stock requests.' : undefined
      }"
      :edit-action-props="{
        disabled: !isClinicOpen,
        tooltip: !isClinicOpen ? 'Clinic is closed. Please open the clinic to edit stock requests.' : undefined
      }"
      :delete-action-props="{
        visible: item => item.status === 'draft',
      }"
    >
      <template #create-form="{ containerClass, submit, triggerDialog }">
        <TransactionForm
          transaction-type="stock-request"
          :container-class="containerClass"
          :products="products"
          :tax-rates="taxRates"
          :stock-rooms="stockRooms"
          :suppliers="suppliers"
          :transform-field-config="transformStockRequestFieldConfig"
          @update:transaction="model = $event"
          @cancel="triggerDialog"
          @create="submit"
        />
      </template>
      <template #edit-form="{ containerClass, item, triggerDialog }">
        <TransactionForm
          :container-class="containerClass"
          :transaction="{ ...fromRawTransaction(item.raw), type: 'stock-request' }"
          :products="products"
          :tax-rates="taxRates"
          :stock-rooms="stockRooms"
          :suppliers="suppliers"
          :transform-field-config="transformStockRequestFieldConfig"
          @update:transaction="model = $event"
          @cancel="triggerDialog"
          @finalize="handleFinalize(fromRawTransaction(item.raw)).then(() => triggerDialog())"
          @void="handleDelete(fromRawTransaction(item.raw)).then(() => triggerDialog())"
          @receive-items="
            handleReceive(fromRawTransaction(item.raw), $event).then(() => triggerDialog())
          "
          @print="onPrint(fromRawTransaction(item.raw))"
        />
      </template>
      <template #cell-status="{ item }">
        <Badge
          v-bind="getStatusBadgeProps(item.status)"
        >
          {{ formatStatusLabel(item.status) }}
        </Badge>
      </template>
    </DataTable>
  </Page>
</template>

<style scoped>
.print-wrapper {
  background-color: white;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 2rem;
  overflow-y: auto;
}

#print-content {
  max-width: 1000px;
  width: 100%;
  margin: 0 auto;
  background-color: white;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}
</style>
