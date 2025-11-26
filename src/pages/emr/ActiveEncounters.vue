<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService as useService } from '@lfh/sdk/core';
import { useEmrEncounters as useList } from '@lfh/sdk/emr';

const props = useService(
  useList({
    includeQueueing: true,
    includeBilling: true,
    query: {
      $active: true,
    },
  }),
);
props.visibleColumns = props.visibleColumns.filter(
  col => !['finishedAt', 'status', 'examType', 'forWrapUp'].includes(col),
);
</script>

<template>
  <Page
    title="Active Encounters"
    subtitle="View and track the progress of active patient encounters in the facility"
  >
    <DataTable
      v-bind="props"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
