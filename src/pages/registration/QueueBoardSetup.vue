<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { AutoForm } from '@lfh/ui/components/data/field';
import { useConfig } from '#/composables/queueing';
import { QueueBoardDisplayTypeEnum } from '@lfh/ui/components/registration/queue-board';

const { data: config, handleUpdate } = useConfig({
  toastActions: true,
});

const fieldConfig = {
  type: 'object',
  properties: {
    queueItemDisplayFormat: {
      type: 'string',
      label: 'Display mode',
      description: 'Select the display mode for the queue board',
      input: {
        component: 'select',
        options: [
          { label: 'Name and Queue No.', value: QueueBoardDisplayTypeEnum.NAME_AND_NUMBER },
          { label: 'Queue No. only', value: QueueBoardDisplayTypeEnum.NUMBER_ONLY },
          { label: 'Name only', value: QueueBoardDisplayTypeEnum.NAME_ONLY },
        ],
      },
    },
  },
};
</script>

<template>
  <Page title="Queue Board" subtitle="Configure queue board display and behavior">
    <AutoForm :field-config="fieldConfig" :model-value="config" @submit="handleUpdate" />
  </Page>
</template>
