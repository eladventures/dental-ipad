<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { AutoForm } from '@lfh/ui/components/data/field';
import { useFormConfig } from '#/composables/emr';

const { data, handleUpdate } = useFormConfig({ toastActions: true });

const fieldConfig = {
  type: 'object',
  properties: {
    enableAllFormsAvailable: {
      type: 'boolean',
      label: 'All Forms Available',
      description: 'All forms are available for use in EMR',
    },
  },
};
</script>

<template>
  <Page title="Forms Configuration" subtitle="Configure form settings and behaviors">
    <AutoForm :field-config="fieldConfig" :model-value="data" @submit="handleUpdate" />
  </Page>
</template>
