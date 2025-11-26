<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { KioskFollowUpPatientFieldsVisibility } from '@lfh/ui/components/registration/kiosk';
import { useKioskNewPatientFields } from '#/composables/registration';

const { data, handleUpdate } = useKioskNewPatientFields({ toastActions: true });
</script>

<template>
  <Page title="New Patient Fields" subtitle="Configure form fields for new patient registration">
    <KioskFollowUpPatientFieldsVisibility :model-value="data" @submit="handleUpdate" />
  </Page>
</template>
