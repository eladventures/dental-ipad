<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, formatPersonName  } from '@lfh/sdk/core';
import { useInventoryStockRoomListProps as useList } from '@lfh/sdk/inventory';
import { StockRoomForm } from '@lfh/ui/components/inventory/stock-room';
import { toFieldConfigOptions } from '#/composables/utils';
import { useMembers } from '#/composables/facility';

const props = useService(useList(), {
  parseCreate: data => ({
    ...data,
    members: data.members?.map(m => ({ ...m, id: m.memberId || m.id })),
  }),
});
props.fieldConfig.items.properties.members.renderConfig = {
  stringify: val => formatPersonName(val?.name),
};
const members = toFieldConfigOptions(useMembers());
</script>

<template>
  <Page title="Stock Rooms" subtitle="Manage inventory storage locations">
    <DataTable
      v-bind="props"
      search-local
      sort-local
      create-action
      edit-action
      delete-action
      refresh-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
      import-dialog-class="max-w-3xl"
      create-dialog-class="max-w-3xl"
    >
      <template #create-form="{ submit }">
        <StockRoomForm variant="create" :members="members" @submit="submit" />
      </template>
      <template #edit-form="{ item, submit }">
        <StockRoomForm variant="edit" :initial-value="item" :members="members" @submit="submit" />
      </template>
    </DataTable>
  </Page>
</template>
