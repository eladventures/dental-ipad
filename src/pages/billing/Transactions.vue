<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useBillingTransactionListProps as useListProps } from '@lfh/sdk/billing';

const props = useDataTableFromListProps(useListProps({}), {
  exportRemote: true,
});
</script>

<template>
  <Page title="Transactions" subtitle="View and manage transactions">
    <DataTable
      v-bind="props"
      export-action
      :visible-columns="props.visibleColumns"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
