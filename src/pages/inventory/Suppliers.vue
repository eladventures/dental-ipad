<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useInventorySupplierListProps as useList } from '@lfh/sdk/inventory';
import { CreateInventorySupplierForm } from '@lfh/ui/components/inventory/supplier';

const props = useService(useList(), {
  select: item => {
    item = { ...item };
    if (item?.address) {
      item.address = { ...item.address };
      item.address.zipCode = item.address.postalCode;
    }
    return item;
  },
  parseCreate: item => {
    if (item?.address) {
      item.address.postalCode = item.address.zipCode;
    }
    return item;
  },
  importFields: ['name', 'description', 'email', 'phone'],
});
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;
props.fieldConfig.items.properties.name.itemImport = true;
</script>

<template>
  <Page title="Suppliers" subtitle="Manage inventory suppliers and vendors">
    <DataTable
      v-bind="props"
      create-action
      edit-action
      delete-action
      import-action
      import-dialog-class="max-w-3xl"
      create-dialog-class="max-w-3xl"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
      container-class="max-h-[80dvh] overflow-y-scroll overflow-x-scroll w-full"
    >
      <template #create-form="{ submit, containerClass }">
        <CreateInventorySupplierForm :container-class="containerClass" @submit="submit" />
      </template>
      <template #edit-form="{ item, submit, containerClass }">
        <CreateInventorySupplierForm
          :initial-value="props.select(item)"
          :container-class="containerClass"
          @submit="submit"
        />
      </template>
    </DataTable>
  </Page>
</template>
