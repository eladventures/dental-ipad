<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { TimeStudyTable } from '@lfh/ui/components/registration/time-study';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useEmrEncounterListProps as useList } from '@lfh/sdk/emr';
import { fromRawEncounterWithTimings } from '#/composables/emr';

const props = useService(
  useList({
    includeQueueing: true,
    includeTimings: true,
    includeTimeStudy: true,
    query: {
      finishedAt: { $exists: true },
    },
  }),
  {
    exportRemote: true,
  }
);
props.visibleColumns = [
  'createdAt',
  'id',
  'patient',
  'tags',
  'timeIn',
  'timeOut',
  'totalTime',
  'productiveTime',
  'idleTime',
];
props.fieldConfig.items.properties.createdAt.itemExport = true;
</script>

<template>
  <Page
    title="Time Study"
    subtitle="Analyze patient wait times and service duration"
    description="Advanced healthcare efficiency analytics tool - measure and analyze patient wait times at each step of care, track service delivery durations, identify bottlenecks in patient flow, compare performance across departments and providers, establish time benchmarks for procedures, generate detailed time study reports, and implement data-driven process improvements to enhance patient experience"
  >
    <DataTable
      v-bind="props"
      view-action
      view-dialog-class="min-w-[90vw] max-h-[100vh] overflow-y-auto"
      export-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #view-form="{ containerClass, item }">
        <TimeStudyTable
          :container-class="containerClass"
          :encounter="fromRawEncounterWithTimings(item)"
        />
      </template>
    </DataTable>
  </Page>
</template>
