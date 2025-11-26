<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useInventoryAdjustmentReasonListProps as useList } from '@lfh/sdk/inventory';
import { CreateInventoryAdjustmentReasonForm } from '@lfh/ui/components/inventory/adjustment-reason';

const props = useService(useList(), {
  create: true,
  delete: true,
});
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;
</script>

<template>
  <Page title="Adjustment Reasons" subtitle="Manage reasons for inventory adjustments">
    <DataTable
      v-bind="props"
      search-local
      sort-local
      create-action
      :create-fields="['name']"
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <CreateInventoryAdjustmentReasonForm @submit="submit" />
      </template>
    </DataTable>
  </Page>
</template>
