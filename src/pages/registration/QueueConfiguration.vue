<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { AutoForm } from '@lfh/ui/components/data/field';
import { useConfig } from '#/composables/queueing';

const { data: config, handleUpdate } = useConfig({
  toastActions: true,
});

const fieldConfig = {
  type: 'object',
  properties: {
    requireDeferReason: {
      label: 'Require Reason For Postponing',
      type: 'boolean',
      description: 'Require a reason for postponing a patient in a queue',
    },
    requireCancelReason: {
      label: 'Require Reason For Canceling',
      type: 'boolean',
      description: 'Require a reason for canceling a patient in a queue',
    },
    endOfEncounterServiceTypes: {
      type: 'string',
      label: 'Auto-end Encounter Flow',
      description:
        'Certain service types may be configured to require payment/HMO approval by default, as well as automatically end the encounter, if no other services are performed.',
      input: {
        component: 'select',
        options: [
          { label: 'Clinical Procedure', value: 'clinical-procedure' },
          { label: 'Diagnostic', value: 'diagnostic' },
        ],
        props: {
          multiple: true,
        },
      },
    },
  },
};
</script>

<template>
  <Page title="Advanced Configuration" subtitle="Configure queue settings and behavior">
    <AutoForm :field-config="fieldConfig" :model-value="config" @submit="handleUpdate" />
  </Page>
</template>
