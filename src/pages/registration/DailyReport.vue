<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useEmrEncounterListProps as useList } from '@lfh/sdk/emr';
import { startOfDay, endOfDay } from 'date-fns';

const props = useService(
  useList({
    includeTimings: true,
    includeQueueing: true,
    filters: {
      createdAt: {
        from: startOfDay(new Date()).getTime(),
        to: endOfDay(new Date()).getTime(),
      },
    },
  }),
);
props.visibleColumns = ['createdAt', 'activeQueueItem', 'timeIn', 'timeOut', 'patient'];
props.fieldConfig.items.properties.organization.itemFilter = false;
props.fieldConfig.items.properties.finishedAt.itemFilter = false;
props.fieldConfig.items.properties.status.itemFilter = false;
props.fieldConfig.items.properties.providers.itemFilter = false;
props.fieldConfig.items.properties.tags.itemFilter = false;
props.fieldConfig.items.properties.forWrapUp.itemFilter = false;
</script>

<template>
  <Page
    title="Daily Report"
    subtitle="View and manage daily transactions and encounters"
    description="Comprehensive daily activity tracking system - monitor all patient visits and interactions within a 24-hour period, analyze registration volumes by department or service type, review provider workloads, track completed encounters, generate daily statistical reports, identify peak activity periods, and maintain accurate records of all patient-related activities each day"
  >
    <DataTable
      v-bind="props"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
