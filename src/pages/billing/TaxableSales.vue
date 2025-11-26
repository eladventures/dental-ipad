<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useBillingInvoiceListProps as useListProps } from '@lfh/sdk/billing';

const props = useDataTableFromListProps(
  useListProps({
    populateCreatedBy: true,
  }),
  { exportRemote: true }
);
props.visibleColumns = [
  'createdAt',
  'transactionNo',
  'id',
  'createdBy',
  'totalItems',
  'amountTaxableGross',
  'amountTaxableSales',
  'tax',
];
</script>

<template>
  <Page
    title="Taxable Sales"
    subtitle="View and manage taxable sales"
    description="Comprehensive financial tracking system for tax-liable transactions - monitor sales subject to taxation, categorize revenue by applicable tax rates, generate reports for tax compliance and filing, maintain documentation for tax audits, track collected tax amounts, and ensure proper financial recording of all taxable healthcare services and products"
  >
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
