<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useBillingInvoiceListProps as useList } from '@lfh/sdk/billing';

const props = useService(
  useList({
    populatePersonalDetails: true,
    query: {
      itemTypes: 'inventory-variant',
    },
  }),
);
</script>

<template>
  <Page title="Total Sales" subtitle="View total sales for the day">
    <DataTable
      v-bind="props"
      :visible-columns="[
        'finalizedAt',
        'createdAt',
        'transactionNo',
        'customer',
        'paid',
        'totalItems',
      ]"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
