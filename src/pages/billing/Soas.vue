<script setup lang="ts">
// import { useSoas } from '#/composables/billing'; // Using the new implementation from billing.items
import { ArReportForm, ArReportView } from '@lfh/ui/components/billing/ar-report';
import { Badge } from '@lfh/ui/components/ui/badge';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { Page } from '@lfh/ui/layouts/page';
import { ref, computed, toRef } from 'vue';
import { startCase } from 'lodash-es';
import { toFieldConfigOptions } from '#/composables/utils';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useBillingItems, useSoas } from '#/composables/billing.items';
import { useBillingPayments } from '#/composables/billing';
import { useBillingSOAListProps as useList, useBillingPaymentMethodListProps } from '@lfh/sdk/billing';
import { useDataTableFromListProps as useService  } from '@lfh/sdk/core';
import { usePartnerCompanies, usePartnerHmos } from '#/composables/organizations';
import { useArrayMap } from '@vueuse/core';
import { Dialog, DialogContent } from '@lfh/ui/components/ui/dialog';
import type { BillingItemQuery } from '@lfh/ui/components/billing/ar-report';
import type { BillingItemsFilter } from '#/composables/billing.items';
import type { Payment } from '@lfh/ui/components/billing/payment-method/types';
import { DollarSign as PaymentIcon } from 'lucide-vue-next';

const props = useService(useList({}), { exportRemote: true });
props.fieldConfig.items.properties.externalId.itemSearch = true;
props.fieldConfig.items.properties.paymentStatus.itemFilter = {
  filterFn: (item: any, value: any) => item.paymentStatus === value,
};

const hmos = toFieldConfigOptions(usePartnerHmos());
const partnerCompanies = toFieldConfigOptions(usePartnerCompanies());
const activeOrganization = useActiveOrganization();

// Get payment methods
const paymentMethodsProps = useService(useBillingPaymentMethodListProps());

// Access payment methods from both possible locations
const paymentMethods = useArrayMap(
  () => {
    // First try items (as used in TransactionWorkspace)
    if (paymentMethodsProps.items && paymentMethodsProps.items.length > 0) {
      return paymentMethodsProps.items;
    }
    // Then try ds.data
    if (paymentMethodsProps.ds?.data && paymentMethodsProps.ds.data.length > 0) {
      return paymentMethodsProps.ds.data;
    }
    return [];
  },
  (item: any) => ({
    value: item.code,
    label: item.name || item.label || item.code,
    type: item.type,
  }),
);

// Add ref for DataTable to allow programmatic refresh
const dataTableRef = ref<InstanceType<typeof DataTable>>();

// Create reactive filter for billing items
const billingItemsFilter = ref<BillingItemsFilter>({
  pageNo: 1,
  pageSize: 20,
});

// Use the new simplified composable
const {
  items: transactions,
  fetch: fetchTransactions,
} = useBillingItems(billingItemsFilter);

const handleSearchSoaTransactions = async (query: BillingItemQuery) => {
  console.log('handleSearchSoaTransactions called with query:', query);
  
  // Map the form query to the filter format
  billingItemsFilter.value = {
    customer: query.partnerId,
    customerType: query.accountType as 'company' | 'hmo',
    startAt: new Date(query.periodCovered.start).getTime(),
    endAt: new Date(query.periodCovered.end).getTime(),
    pageNo: 1,
    pageSize: 20,
  };
  
  // Force fetch when search is triggered
  await fetchTransactions();
}

// Use the SOA composable for create operations
const { handleCreate, handleUpdate } = useSoas();

// Override the onCreate handler to use our implementation
(props as any).onCreate = async (data: any) => {
  await handleCreate(data);
};

(props as any).onUpdate = async (item: any, data: any) => {
  const result = await handleUpdate(item, data);
  // Optional: Manually trigger refresh after update if needed
  // dataTableRef.value?.triggerRefresh();
  return result;
}

// Helper function to get badge variant based on payment status
const getPaymentStatusClass = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'fully-paid':
      return 'bg-[#7fad33] text-white hover:bg-[#7fad33]/80';
    case 'partially-paid':
    return 'bg-yellow-500 text-white hover:bg-yellow-500/80';
    case 'unpaid':
    return 'bg-red-500 text-white hover:bg-red-500/90';
    default:
      return 'default';
  }
};

// Helper function to format payment status label
const getPaymentStatusLabel = (status: string): string => {
  return startCase(status);
};

// State for viewing SOA payments
const selectedSoa = ref<any>(null);
const selectedSoaId = ref<string | null>(null);

// Initialize billing payments composable with computed filter
const billingPaymentsFilter = computed(() => 
  selectedSoaId.value ? { target: selectedSoaId.value } : {}
);

// Use the composable during setup, not in event handler
const { data: billingPaymentsData, handleDelete: handleDeletePayment, handleCreate: handleCreatePayment } = useBillingPayments(billingPaymentsFilter, {
  enabled: () => !!selectedSoaId.value
});

const billingPayments = computed(() => {
  return billingPaymentsData.value?.data;
});

const paymentsDialogModel = ref(false);

// Handler for view action
const handleView = (item: any) => {
  selectedSoa.value = item;
  selectedSoaId.value = item.id;
  paymentsDialogModel.value = true;
  return true; // Allow dialog to open
};

const handleRemovePayment = async (paymentId: string) => {
  await handleDeletePayment({ id: paymentId });
  dataTableRef.value?.triggerRefresh();
};

const handleAddPayment = async (payment: Payment) => {
  await handleCreatePayment({
    ...payment,
    target: selectedSoaId.value,
    type: 'soa',
  });
  dataTableRef.value?.triggerRefresh();
};
</script>

<template>
  <Dialog v-model:open="paymentsDialogModel">
    <DialogContent class="max-w-4xl">
      <ArReportView 
        :item="selectedSoa" 
        :payments="billingPayments"
        :payment-methods="paymentMethods" 
        @remove-payment="handleRemovePayment"
        @create-payment="handleAddPayment"
      />
    </DialogContent>
  </Dialog>
  <Page
    title="AR Reports"
    subtitle="View and Manage the total Revenue from various account transactions"
    description="Access comprehensive statement of accounts (SOA) for tracking financial performance - analyze revenue streams, monitor account balances, generate reports on transaction history, and maintain accurate financial records for accounting and audit purposes"
  >
    <DataTable
      ref="dataTableRef"
      v-bind="props"
      create-dialog-class="min-w-[70vw]"
      edit-dialog-class="min-w-[70vw]"
      view-dialog-class="min-w-[80vw]"
      create-action
      edit-action
      view-action
      :view-icon="PaymentIcon"
      view-label="Payments"
      :view-action-handler="handleView"
      refresh-action
      export-action
      delete-action
      scrollable-table
      :headers-classes="{
        createdAt: 'min-w-[150px]',
        receivedAt: 'min-w-[150px]',
        paymentStatus: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <ArReportForm
          variant="create"
          :hmos="hmos"
          :companies="partnerCompanies"
          :transactions="transactions"
          :facility-id="activeOrganization?.id"
          @search-soa-transactions="handleSearchSoaTransactions"
          @submit="submit"
        />
      </template>
      <template #edit-form="{ item, submit }">
        <ArReportForm
          variant="edit"
          :initial-value="item"
          :hmos="hmos"
          :companies="partnerCompanies"
          :transactions="transactions"
          :facility-id="activeOrganization?.id"
          @search-soa-transactions="handleSearchSoaTransactions"
          @submit="submit"
        />
      </template>
      <template #cell-paymentStatus="{ item }">
        <Badge 
          :class="getPaymentStatusClass(item.paymentStatus)"
          variant="outline"
        >
          {{ getPaymentStatusLabel(item.paymentStatus) }}
        </Badge>
      </template>
    </DataTable>
  </Page>
</template>
