<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService as useService } from '@lfh/sdk/core';
import { useEmrPatients as useList } from '@lfh/sdk/emr';

const props = useService(
  useList({
    populatePersonalDetails: true,
    useArchived: true,
  }),
);
props.fieldConfig.items.properties.name.itemSearch = true;
</script>

<template>
  <Page title="Archived Patients" subtitle="View and manage archived patient records">
    <DataTable
      v-bind="props"
      restore-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
