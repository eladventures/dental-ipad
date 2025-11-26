<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useEmrPatientTagListProps as useList } from '@lfh/sdk/emr';
import { TagsCreateForm } from '@lfh/ui/components/registration/patient';

const props = useService(useList(), {
  parseCreate: item => ({
    name: item.tag,
  }),
});
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.code.itemSearch = true;
</script>

<template>
  <Page title="Patient Tags" subtitle="Manage patient classification tags and categories">
    <DataTable
      v-bind="props"
      create-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <TagsCreateForm @submit="submit" />
      </template>
    </DataTable>
  </Page>
</template>
