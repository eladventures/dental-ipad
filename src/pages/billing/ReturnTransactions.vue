<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useBillingReturnListProps as useListProps } from '@lfh/sdk/billing';

const props = useDataTableFromListProps(useListProps({}), { exportRemote: true });
</script>

<template>
  <Page
    title="Return Transactions"
    subtitle="View and manage return transactions"
    description="Comprehensive system for processing and tracking returned items and services - handle product returns, manage service refunds, process credit adjustments, document return reasons, maintain return transaction history, and ensure proper accounting for all reversals and refunds in your healthcare facility"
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
