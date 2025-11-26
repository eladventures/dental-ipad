<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useInventoryVariantListProps as useListProps } from '@lfh/sdk/inventory';

const props = useDataTableFromListProps(
  useListProps({
    useArchived: true,
    includeMedicineMetadata: true,
  }),
);
props.visibleColumns = props.visibleColumns.filter(
  column => !['product', 'sellable', 'onlineSellable', 'stock', 'stockStatus'].includes(column),
);
props.fieldConfig.items.properties.name.itemSearch = true;
</script>

<template>
  <Page title="Products" subtitle="Manage inventory products and their details">
    <DataTable
      class="max-w-[83vw] overflow-x-auto"
      v-bind="props"
      scrollable-table
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
