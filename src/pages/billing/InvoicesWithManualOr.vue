<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useBillingInvoiceListProps as useListProps } from '@lfh/sdk/billing';

const props = useDataTableFromListProps(
  useListProps({
    query: {
      manualORIssued: true,
    },
  }),
  {
    exportRemote: true,
  }
);
props.visibleColumns = props.visibleColumns.filter(
  column =>
    !['isManualORIssued', 'finalizedAt', 'balance', 'amountDue', 'cashChange'].includes(column),
);
</script>

<template>
  <Page
    title="Invoices With Manual OR"
    subtitle="View and manage invoices with manually issued official receipts"
    description="Specialized system for handling traditionally processed receipts - track transactions with handwritten or separately issued official receipts, manage manual receipt documentation, ensure proper reconciliation between digital invoices and physical receipts, maintain compliance with financial regulations, and seamlessly integrate manual processes with your digital billing system"
  >
    <DataTable
      v-bind="props"
      export-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
