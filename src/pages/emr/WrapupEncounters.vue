<script setup lang="ts">
import { Badge } from '@lfh/ui/components/ui/badge';
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService as useService } from '@lfh/sdk/core';
import { useEmrEncounters as useList } from '@lfh/sdk/emr';
import { useRouter } from 'vue-router';

const props = useService(
  useList({
    includeBilling: true,
    includeQueueing: true,
    query: {
      $active: true,
      // for wrap-up only. i.e., show encounters that have active queue items
      // $hasActiveQueueItems: true,
    },
  }),
);
props.visibleColumns = props.visibleColumns.filter(c => !['finishedAt'].includes(c));
props.fieldConfig.items.properties.status.itemFilter = false;
props.fieldConfig.items.properties.finishedAt.itemFilter = false;
props.fieldConfig.items.properties.organization.itemFilter = false;

const router = useRouter();
const onView = item => {
  router.push({
    name: 'emr-encounter-workspace',
    query: {
      encounter: item.id,
      disable: 'create',
      enable: 'end-encounter',
    },
  });
};

const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1);
};
</script>

<template>
  <Page
    title="Wrap-Up List"
    subtitle="Stay on top of patient care—view and wrap up active cases in the facility"
  >
    <DataTable
      v-bind="props"
      view-action
      :view-action-handler="onView"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #cell-status="{ item }">
        <Badge class="bg-[#7fad33] hover:bg-[#7fad33]/80">
          {{ formatStatus(item.status) }}
        </Badge>
      </template>
    </DataTable>
  </Page>
</template>
