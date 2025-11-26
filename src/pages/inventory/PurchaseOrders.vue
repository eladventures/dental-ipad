<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, useServiceList  } from '@lfh/sdk/core';
import { useInventoryTransactionListProps as useList, useInventoryStockRoomListProps, useInventorySupplierListProps, useInventoryStockConfigurationListProps  } from '@lfh/sdk/inventory';
import { toFieldConfigOptions } from '#/composables/utils';
import { fromRawTransaction, useTransactions  } from '#/composables/inventory';
import { useBillingTaxTypeListProps } from '@lfh/sdk/billing';
import { TransactionForm } from '@lfh/ui/components/inventory/transaction';
import { ref, nextTick, watch, reactive } from 'vue';
import { PrintInventoryTransaction } from '@lfh/ui/components/inventory/print-inventory-transaction';
import { useRouter } from 'vue-router';
import { useClinicAttendance } from '#/composables/attendance';
import { Badge } from '@lfh/ui/components/ui/badge';
import { useActiveOrganization } from '@lfh/sdk/organizations';

const router = useRouter();

// Get clinic attendance status
const { isClinicOpen } = useClinicAttendance();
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
  'createdAt',
  'status',
  'startAt',
  'expiresAt',
  'quantity',
  'supplier',
  'reason',
  'stockRoom',
];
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

// options
const model = ref<any>(null);

const activeOrganization = useActiveOrganization();
// Create a reactive query object that we'll mutate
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

const products = toFieldConfigOptions(
  useServiceList(
    useInventoryStockConfigurationListProps({
      query: productsQueryReactive,
      alwaysSellable: true,
      supplierType: 'inventory-supplier',
    }),
  ), {
    select: (v: any) => ({ id: v.id, name: v.variantName, ...v }),
  }
);
const taxRates = toFieldConfigOptions(useServiceList(useBillingTaxTypeListProps()), {
  select: (v: any) => ({ id: v.code, ...v }),
});
const stockRooms = toFieldConfigOptions(useServiceList(useInventoryStockRoomListProps()), {
  select: (v: any) => ({ id: v.name, name: v.name }),
});
const suppliers = toFieldConfigOptions(useServiceList(useInventorySupplierListProps()));
const printTransaction = ref<any>(null);
const printMode = ref(false);

// Field configuration transformer for purchase-order transaction type
const transformPurchaseOrderFieldConfig = (config: any, _transactionType: string, transaction: any) => {
  // Configure stockRoom field
  config.properties.stockRoom.input.props.disabled = !!transaction;

  // Configure stockDue field - visible for purchase-order
  config.properties.stockDue.input.props.disabled = !!transaction;
  config.properties.stockDue.input.visible = true;

  // Configure supplier field - visible for purchase-order
  config.properties.supplier.input.props.disabled = !!transaction;
  config.properties.supplier.input.visible = true;

  // Hide sourceStockRoom field (not used in purchase orders)
  config.properties.sourceStockRoom.input.visible = false;

  // Hide reason field (not used in purchase orders)
  config.properties.reason.input.visible = false;

  return config;
};

const startCase = (str: string) => {
  return str
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

const getStatusVariant = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: 'secondary',
    pending: 'default',
    confirmed: 'default',
    received: 'received',
    finalized: 'success',
    cancelled: 'destructive',
    voided: 'destructive',
    active: 'default',
    intransit: 'warning',
  };
  return statusMap[status] || 'default';
};

const onPrint = async (item: any) => {
  console.log('print.1');

  // First safely process the transaction
  let transaction = item;

  // Only process raw if it exists
  if (item && item.raw) {
    transaction = fromRawTransaction(item.raw);
    console.log('print.2 - Processed transaction:', transaction);
  }

  // Ensure the ID is a proper string
  const cleanTransaction = {
    ...transaction,
    id: transaction?.id
      ? typeof transaction.id === 'string'
        ? transaction.id
        : transaction.id.toString()
      : 'N/A',
  };

  printTransaction.value = cleanTransaction;
  printMode.value = true;
  await nextTick();
  const style = document.createElement('style');
  style.textContent = `
    @media print {
      body, html {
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

    // Redirect back to purchase orders list
    router.push('/inventory/purchase-orders');
  }, 1000);
};
</script>

<template>
  <div v-if="printTransaction" id="print-area" :class="['print-wrapper', { hidden: !printMode }]">
    <div id="print-content">
      <PrintInventoryTransaction
        :items="printTransaction?.items || []"
        :recipient="printTransaction?.supplier || { name: 'Unknown Supplier', address: null, email: null, phone: null }"
        :stock-room="printTransaction?.stockRoom || 'N/A'"
        :transaction="printTransaction"
        :parent-transaction="printTransaction?.parentTransaction"
        transaction-type="purchase-order"
      />
    </div>
  </div>

  <Page v-show="!printMode" title="Purchase Orders" subtitle="Track and manage inventory purchases from suppliers">
    <DataTable
      v-bind="props"
      create-action
      create-dialog-hide-header
      refresh-action
      create-dialog-class="h-[100vh] min-w-[100vw]"
      edit-action
      edit-dialog-hide-header
      edit-dialog-class="h-[100vh] min-w-[100vw]"
      delete-action
      :create-action-props="{
        disabled: !isClinicOpen,
        tooltip: !isClinicOpen ? 'Clinic is closed. Please open the clinic to create purchase orders.' : undefined
      }"
      :edit-action-props="{
        disabled: !isClinicOpen,
        tooltip: !isClinicOpen ? 'Clinic is closed. Please open the clinic to edit purchase orders.' : undefined
      }"
      :delete-action-props="{
        visible: (item: any) => item.status === 'draft',
      }"
    >
      <template #create-form="{ containerClass, submit, triggerDialog }">
        <TransactionForm
          transaction-type="purchase-order"
          :container-class="containerClass"
          :products="products"
          :tax-rates="taxRates"
          :stock-rooms="stockRooms"
          :suppliers="suppliers"
          :transform-field-config="transformPurchaseOrderFieldConfig"
          @update:transaction="model = $event"
          @cancel="triggerDialog"
          @create="submit"
        />
      </template>
      <template #edit-form="{ containerClass, item, triggerDialog }">
        <TransactionForm
          :container-class="containerClass"
          :transaction="fromRawTransaction(item.raw)"
          :products="products"
          :tax-rates="taxRates"
          :stock-rooms="stockRooms"
          :suppliers="suppliers"
          :transform-field-config="transformPurchaseOrderFieldConfig"
          @update:transaction="model = $event"
          @cancel="triggerDialog"
          @finalize="handleFinalize(fromRawTransaction(item.raw)).then(() => triggerDialog())"
          @receive-items="
            handleReceive(fromRawTransaction(item.raw), $event).then(() => triggerDialog())
          "
          @print="onPrint(fromRawTransaction(item.raw))"
        />
      </template>
      <template #cell-status="{ item }">
        <Badge
          :variant="getStatusVariant(item.status)"
          :class="{
            'status-received': item.status === 'received',
            'status-intransit': item.status === 'intransit'
          }"
        >
          {{ startCase(item.status) }}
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

:deep(.status-received) {
  background-color: #7fad33;
  color: white;
  border-color: #7fad33;
}

:deep(.status-intransit) {
  background-color: #f59e0b;
  color: white;
  border-color: #f59e0b;
}
</style>
