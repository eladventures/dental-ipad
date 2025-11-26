<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, useServiceList } from '@lfh/sdk/core';
import { useMedicineConfigurationListProps as useList, useMedicineListProps  } from '@lfh/sdk/medicines';
import {
  CreateFavoriteMedicineForm,
  EditFavoriteMedicineForm,
} from '@lfh/ui/components/medicine/favorite';
import { toFieldConfigOptions } from '#/composables/utils';

const props = useService(useList());

props.fieldConfig.items.properties.medicine.itemSearch = true;
props.fieldConfig.items.properties.brandName.itemSearch = true;

const medicines = toFieldConfigOptions(useServiceList(useMedicineListProps({ cache: false })));
</script>

<template>
  <Page
    title="Favorite Medicines"
    subtitle="Manage your frequently prescribed medicines for quick access"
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
      <template #create-form="{ containerClass, submit }">
        <CreateFavoriteMedicineForm
          :container-class="containerClass"
          :medicines="medicines"
          @submit="submit"
        />
      </template>
      <template #edit-form="{ item, containerClass, submit }">
        <EditFavoriteMedicineForm
          :container-class="containerClass"
          :initial-value="item"
          :model-value="item"
          :medicines="medicines"
          @submit="submit"
        />
      </template>
    </DataTable>
  </Page>
</template>
