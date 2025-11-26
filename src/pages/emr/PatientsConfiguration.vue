<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { PatientConfigForm } from '@lfh/ui/components/emr/patient-config';
import { usePatientConfig } from '#/composables/emr';

const { data, handleUpdate } = usePatientConfig({ toastActions: true });
</script>

<template>
  <Page title="Patient Settings" subtitle="Configure patient-related settings and defaults">
    <PatientConfigForm :model-value="data" @submit="handleUpdate" />
  </Page>
</template>
