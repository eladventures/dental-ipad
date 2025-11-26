<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { KioskFollowUpPatientFieldsVisibility } from '@lfh/ui/components/registration/kiosk';
import { useKioskFollowupFields } from '#/composables/registration';

const { data, handleUpdate } = useKioskFollowupFields({ toastActions: true });
</script>

<template>
  <Page title="Followup Patient Fields" subtitle="Configure form fields for returning patients">
    <KioskFollowUpPatientFieldsVisibility :model-value="data" @submit="handleUpdate" />
  </Page>
</template>
