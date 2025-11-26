<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService as useService } from '@lfh/sdk/core';
import { useQueues as useList } from '@lfh/sdk/queueing';
import { useRouter } from 'vue-router';
import { RegistrationQueueTableItem } from '#/components/registration/queue-item';

const props = useService(
  useList({
    query: {
      type: { $in: ['receptionist'] },
    },
  }),
);
props.visibleColumns = props.visibleColumns.filter(
  column => !['writers', 'related', 'createdAt'].includes(column),
);
props.fieldConfig.items.properties.type.itemFilter = false;

const router = useRouter();
props.actions.push({
  name: 'select',
  label: 'Select',
  priority: 'primary',
  scope: 'item',
  handler: item => {
    if (!item?.id) return;
    router.push({
      name: 'registration-queue-workspace',
      params: { id: item.id },
      query: { counterId: item.counterId },
    });
  },
});
</script>

<template>
  <Page
    title="Registration Queues"
    subtitle="Organize and manage patient queues"
    description="Complete patient flow management system - organize waiting patients efficiently, monitor queue times and priorities, assign patients to specific counters or providers, manage check-ins and check-outs, track service delivery progress, streamline departmental workflow, and ensure optimal patient experience by minimizing wait times across all departments"
  >
    <DataTable v-bind="props" :views="['grid', 'table']" item-title="name">
      <template #item="{ item, onClick }">
        <RegistrationQueueTableItem :queue="item" @click="onClick(item)" />
      </template>
    </DataTable>
  </Page>
</template>
