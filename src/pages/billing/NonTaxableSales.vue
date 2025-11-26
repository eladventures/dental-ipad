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
  'amountGross',
  'amountTaxExemptSales',
  'amountTaxZeroRatedSales',
];
</script>

<template>
  <Page
    title="Non-Taxable Sales"
    subtitle="View and manage non-taxable sales"
    description="Specialized financial tracking system for tax-exempt transactions - monitor sales that qualify for tax exemptions, categorize non-taxable revenue streams, generate detailed reports for tax compliance, maintain documentation for tax audits, and ensure proper financial recording of all tax-exempt healthcare services"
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
