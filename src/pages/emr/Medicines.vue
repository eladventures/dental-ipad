<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useMedicineListProps as useList } from '@lfh/sdk/medicines';
import { CreateMedicineForm, EditMedicineForm } from '@lfh/ui/components/medicine/medicine';
import { Badge } from '@lfh/ui/components/ui/badge';

const props = useService(useList(), {
  parseCreate: item => ({
    ...item,
    formulations: item.formulations?.map(f => ({ formulation: f.formulation })),
  }),
});
props.fieldConfig.items.properties.genericName.itemSearch = true;
props.fieldConfig.items.properties.brandName.itemSearch = true;
props.fieldConfig.items.properties.formulations.renderConfig = {
  stringify: val => val?.formulation,
};
</script>

<template>
  <Page title="Medicines" subtitle="Manage and organize your facility's medicine catalog">
    <DataTable
      v-bind="props"
      create-action
      edit-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <CreateMedicineForm @submit="submit" />
      </template>
      <template #edit-form="{ item, submit }">
        <EditMedicineForm :initial-value="item" @submit="submit" />
      </template>
      <template #cell-formulations="{ item }">
        <div class="flex flex-wrap gap-2">
          <Badge v-for="formulation in item.formulations" :key="formulation.id" variant="secondary">
            {{ formulation.formulation }}
          </Badge>
        </div>
      </template>
    </DataTable>
  </Page>
</template>
