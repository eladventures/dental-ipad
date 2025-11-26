<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { MultipleConsultConfig } from '@lfh/ui/components/emr/multiple-consultations-config';
import { useConfig } from '#/composables/emr';

const { data, handleUpdate } = useConfig({ toastActions: true });
</script>

<template>
  <Page title="Advanced Configuration" subtitle="Configure advanced settings for your EMR system">
    <MultipleConsultConfig :model-value="data" @submit="handleUpdate" />
  </Page>
</template>
