<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService as useService } from '@lfh/sdk/core';
import { useQueues as useList } from '@lfh/sdk/queueing';
import { useActiveOrganizationMembership } from '@lfh/sdk/organizations';
import { useRouter } from 'vue-router';
import { RegistrationQueueTableItem } from '#/components/registration/queue-item';

const activeMembership = useActiveOrganizationMembership();
const props = useService(
  useList({
    query: {
      type: { $in: ['doctor', 'nurse', 'therapist'] },
      $memberWriteAllowed: activeMembership.value?.id,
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
      name: 'emr-encounter-workspace',
      query: {
        queue: item.id,
        nextStep: 'emr-queues',
        goBackRoute: JSON.stringify({ name: 'emr-queues' }),
      },
    });
  },
});
</script>

<template>
  <Page
    title="Medical Record Queues"
    subtitle="Keep track of your patients—manage them across various medical queues"
  >
    <DataTable v-bind="props" :views="['grid', 'table']" item-title="name">
      <template #item="{ item, onClick }">
        <RegistrationQueueTableItem :queue="item" @click="onClick(item)" />
      </template>
    </DataTable>
  </Page>
</template>
