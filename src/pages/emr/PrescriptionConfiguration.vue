<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { PrescriptionLayoutConfig } from '@lfh/ui/components/emr/prescription-configurations';
import { useMyAccountConfig } from '#/composables/myaccounts';

const { data, handleSave } = useMyAccountConfig({
  toastActions: true,
  select: v => ({
    useTabular: v.prescription?.layout === 'tabular',
  }),
  parse: v => ({
    prescription: {
      layout: v.useTabular ? 'tabular' : 'default',
    },
  }),
});
</script>

<template>
  <Page title="Prescription Configuration" subtitle="Configure prescription settings and templates">
    <PrescriptionLayoutConfig :model-value="data" @submit="handleSave" />
  </Page>
</template>
