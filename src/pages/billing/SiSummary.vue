<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useBillingInvoiceListProps as useListProps } from '@lfh/sdk/billing';

const props = useDataTableFromListProps(
  useListProps({
    populateCreatedBy: true,
    includeSISummary: true,
  }),
  { exportRemote: true }
);
props.visibleColumns = [
  'createdAt',
  'transactionNo',
  'amountGross',
  'amountTaxableSales',
  'tax',
  'amountTaxExemptSales',
  'amountTaxZeroRatedSales',
  'returnTransactionOtherIncome',
  'discountSC',
  'discountPWD',
  'discountDIPLOMAT',
  'discountATH',
  'discountSP',
  'discountOTHERS',
  'amountReturned',
  'amountVoided',
  'amountDeducted',
  'taxRemovedSC',
  'taxRemovedPWD',
  'taxRemovedDIPLOMAT',
  'taxRemovedATH',
  'taxRemovedSP',
  'taxRemovedOTHERS',
  'taxRemovedReturns',
  'taxOthers',
  'taxRemoved',
  'vatPayable',
  'paymentReceived',
];
</script>

<template>
  <Page title="Sales Summary" subtitle="View and manage sales summary">
    <DataTable
      class="max-w-[83vw] overflow-x-auto"
      v-bind="props"
      export-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
