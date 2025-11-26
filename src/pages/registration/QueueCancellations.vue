<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useQueueItemListProps as useList } from '@lfh/sdk/queueing';

const props = useService(
  useList({
    query: {
      $or: [{ deferredAt: { $exists: true } }, { finishReason: { $exists: true } }],
    },
  }),
  {
    exportRemote: true,
  }
);
props.visibleColumns = props.visibleColumns.filter(column => !['status'].includes(column));
props.fieldConfig.items.properties.createdAt.itemExport = true;
props.fieldConfig.items.properties.status.itemFilter = false;
</script>

<template>
  <Page
    title="Queue Cancellation Report"
    subtitle="Monitor patients who cancel their appointments or leave without being seen"
    description="Complete no-show and cancellation tracking system - record and analyze patients who cancel visits or leave before receiving care, document cancellation reasons, identify patterns in missed appointments, generate cancellation reports, implement preventive measures for high-cancellation services, track financial impact of no-shows, and improve resource allocation based on cancellation data"
  >
    <DataTable
      v-bind="props"
      export-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
