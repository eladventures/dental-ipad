<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useInventoryProductTypeListProps as useList } from '@lfh/sdk/inventory';
import { CreateInventoryProductTypeForm } from '@lfh/ui/components/inventory/product-type';

const props = useService(useList());
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;
</script>

<template>
  <Page title="Product Types" subtitle="Manage inventory product types and categories">
    <DataTable
      v-bind="props"
      search-local
      sort-local
      create-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <CreateInventoryProductTypeForm @submit="submit" />
      </template>
    </DataTable>
  </Page>
</template>
