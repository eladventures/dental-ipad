<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { PatientInfoFields } from '@lfh/ui/components/registration/patient';
import { usePatientInfoFields } from '#/composables/registration';

const { data, handleUpdate } = usePatientInfoFields({ toastActions: true });
</script>

<template>
  <Page
    title="Patient Form Fields"
    subtitle="Configure patient registration form fields and validation"
  >
    <PatientInfoFields :model-value="data" @submit="handleUpdate" />
  </Page>
</template>
