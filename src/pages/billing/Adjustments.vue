<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, formatCurrency } from '@lfh/sdk/core';
import { useBillingInvoiceItemListProps as useList } from '@lfh/sdk/billing';
import { useRouter } from 'vue-router';

const props = useService(
  useList({
    includeSubject: true,
    includeInvoice: true,
    includeDailyCensus: true,
    includePayments: true,
    includeDiagnosis: true,
    query: {
      finalizedAt: { $exists: true },
      $or: [
        { amendment: true },
        { voidedAt: { $exists: true } },
        { returnedAt: { $exists: true } },
      ],
    },
  }),
  {
    exportRemote: true,
  }
);
// props.fieldConfig.items.properties.paymentsBreakdown.renderConfig = {
//   stringify: val => `${formatCurrency(val?.amount || 0)} (${val?.method})`,
// };
props.fieldConfig.items.properties.sharesBreakdown.renderConfig = {
  stringify: val => `${formatCurrency(val?.amount || 0)} (${val?.name})`,
};
props.fieldConfig.items.properties.customer.itemExport = true;
const router = useRouter();
props.actions.push({
  name: 'viewInvoice',
  scope: 'item',
  handler: item => {
    if (!item?.invoice) return;
    router.push({
      name: 'billing-transaction-workspace',
      params: { id: item.invoice },
    });
  },
});
</script>

<template>
  <Page
    title="Billing Adjustments"
    subtitle="View and Manage Voided, Returned, and Revised transactions"
  >
    <DataTable
      v-bind="props"
      export-action
      scrollable-table
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
