<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useBillingInvoiceItemDiscountedListProps as useList } from '@lfh/sdk/billing';

const props = useService(
  useList({
    includeDiscounts: true,
    includeTax: true,
    includeCreator: true,
  }),
  { exportRemote: true }
);
props.visibleColumns = [
  'createdAt',
  'name',
  'quantity',
  'price',
  'priceGross',
  'priceNet',
  'discount',
  // 'discounts',
  'taxableSales',
  'tax',
  'taxExemptSales',
  'zeroRatedSales',
  'invoiceTransactionNo',
  'createdBy',
];

// props.fieldConfig.items.properties.customer.itemExport = true;
</script>

<template>
  <Page title="Discounts Report" subtitle="View and manage discounted transactions">
    <DataTable
      v-bind="props"
      export-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
