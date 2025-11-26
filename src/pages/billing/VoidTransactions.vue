<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useBillingVoidListProps as useListProps } from '@lfh/sdk/billing';

const props = useDataTableFromListProps(useListProps({}), { exportRemote: true });
</script>

<template>
  <Page
    title="Void Transactions"
    subtitle="View and manage void transactions"
    description="Comprehensive system for tracking canceled financial activities - monitor voided sales, document reasons for transaction cancellations, maintain audit trails of voided operations, generate void reports for accounting purposes, ensure proper handling of canceled transactions, and maintain compliance with financial regulations regarding voided receipts"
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
