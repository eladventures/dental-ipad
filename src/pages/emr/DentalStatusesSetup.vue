<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useEmrDentalStatusListProps as useList } from '@lfh/sdk/emr';
import {
  CustomDentalStatusCreateForm,
  CustomDentalStatusEditForm,
} from '@lfh/ui/components/emr/dental';

const props = useService(useList(), {
  select: item => {
    if (!item.select) {
      item = { ...item };
      delete item.select;
    }
    return item;
  },
});
props.fieldConfig.items.properties.category.itemSearch = true;
</script>

<template>
  <Page
    title="Dental Statuses"
    subtitle="Manage and configure dental status options for patient records"
  >
    <DataTable
      v-bind="props"
      create-action
      edit-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #cell-colorCoding="{ item }">
        <div class="flex items-center gap-2">
          <div class="w-4 h-4 rounded-full" :style="{ backgroundColor: item.colorCoding }" />
          <span>{{ item.colorCoding }}</span>
        </div>
      </template>
      <template #create-form="{ submit }">
        <CustomDentalStatusCreateForm @submit="submit" />
      </template>
      <template #edit-form="{ item, submit }">
        <CustomDentalStatusEditForm :model-value="props.select(item)" @submit="submit" />
      </template>
    </DataTable>
  </Page>
</template>
