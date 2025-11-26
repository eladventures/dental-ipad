<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useQueuesListProps as useList } from '@lfh/sdk/queueing';
import { RegistrationQueueCreateForm } from '@lfh/ui/components/registration/queues';
import { toFieldConfigOptions } from '#/composables/utils';
import { useMembers } from '#/composables/facility';
import { useQueues } from '#/composables/queueing';

const props = useService(useList());
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;

const members = toFieldConfigOptions(useMembers());
const queues = toFieldConfigOptions(useQueues());
</script>

<template>
  <Page title="Queue Setup" subtitle="Configure registration queues and their settings">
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
        <RegistrationQueueCreateForm :members="members" :queues="queues" @submit="submit" />
      </template>
      <template #edit-form="{ item, submit }">
        <RegistrationQueueCreateForm
          :members="members"
          :queues="queues"
          :model-value="item"
          @submit="submit"
        />
      </template>
    </DataTable>
  </Page>
</template>
