<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useBillingInvoiceListProps as useList } from '@lfh/sdk/billing_new';

const props = useService(useList());
props.visibleColumns = ['createdAt', 'status', 'amountTotal'];
</script>

<template>
  <Page title="Transactions" subtitle="View and manage your paid booking transactions">
    <DataTable
      v-bind="props"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
