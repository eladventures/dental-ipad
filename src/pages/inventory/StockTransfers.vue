<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, useServiceList  } from '@lfh/sdk/core';
import { useInventoryTransactionListProps as useList, useInventoryStockRoomListProps, useInventoryStockConfigurationListProps  } from '@lfh/sdk/inventory';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useTransactions, fromRawTransaction  } from '#/composables/inventory';
import { StockTransferStepper } from '@lfh/ui/components/inventory/transaction';
import { ref, computed, nextTick } from 'vue';
import { toFieldConfigOptions } from '#/composables/utils';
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
  supplier: activeOrganization.value?.id,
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
  'items',
];
props.fieldConfig.items.properties.supplier.label = 'Branch';
props.fieldConfig.items.properties.items.itemSearch = true;
props.fieldConfig.items.properties.items.renderConfig = {
  stringify: val => val?.variant?.name,
};
const { handleReject, handleAcknowledge, handleApprove, handleTransfer } = useTransactions(
  undefined,
  { enabled: () => false },
);

// options
const stockRooms = toFieldConfigOptions(useServiceList(useInventoryStockRoomListProps()), {
  select: v => ({ id: v.name, name: v.name }),
});

// Current transaction being edited (for stock config query)
const currentEditTransaction = ref<any>(null);

// Stock configurations for the current transaction
const stockConfigQuery = computed(() => {
  if (!currentEditTransaction.value?.items?.length) return {};

  // Extract variant IDs from transaction items
  const variantIds = currentEditTransaction.value.items
    .map((item: any) => item.product?.id || item.variant?.id)
    .filter(Boolean);

  if (!variantIds.length) return {};

  return {
    variant: { $in: variantIds },
    warehouse: activeOrganization.value?.id,
  };
});

const stockConfigProps = useInventoryStockConfigurationListProps({
  query: stockConfigQuery,
});

const { data: stockConfigurations } = useServiceList(stockConfigProps);

const printTransaction = ref<any>(null);
const printMode = ref(false);

const onPrint = async (item: any) => {
  console.log('print.1');
  printTransaction.value = item;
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

    // Redirect back to stock transfers list
    router.push('/inventory/stock-transfers');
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
        transaction-type="stock-transfer"
      />
    </div>
  </div>

  <Page 
    v-show="!printMode" 
    title="Requests to Fulfill" 
    subtitle="Review and fulfill stock requests from your network"
    description="Process stock requests received from other stock rooms within your organization or to the parent clinic's warehouse. Review, approve, and transfer inventory items to requesting locations within your organization."
  >
    <DataTable
      v-bind="props"
      edit-action
      edit-dialog-hide-header
      edit-dialog-class="h-[100vh] min-w-[100vw]"
      :edit-action-props="{
        disabled: !isClinicOpen,
        tooltip: !isClinicOpen ? 'Clinic is closed. Please open the clinic to edit stock transfers.' : undefined
      }"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #edit-form="{ containerClass, item, triggerDialog }">
        <StockTransferStepper
          v-if="currentEditTransaction = fromRawTransaction(item.raw)"
          :container-class="containerClass"
          :transaction="{ ...currentEditTransaction, type: 'stock-transfer' }"
          :stock-rooms="stockRooms"
          :stock-configurations="stockConfigurations?.data || []"
          @cancel="() => { currentEditTransaction = null; triggerDialog(); }"
          @reject="handleReject(currentEditTransaction).then(() => { currentEditTransaction = null; triggerDialog(); })"
          @acknowledge="handleAcknowledge(currentEditTransaction).then(() => { currentEditTransaction = null; triggerDialog(); })"
          @approve-items="
            handleApprove(currentEditTransaction, $event).then(() => { currentEditTransaction = null; triggerDialog(); })
          "
          @transfer-items="
            handleTransfer(currentEditTransaction, $event).then(() => { currentEditTransaction = null; triggerDialog(); })
          "
          @print="onPrint(currentEditTransaction)"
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
