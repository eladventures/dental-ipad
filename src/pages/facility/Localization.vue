<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { OrganizationTerminologySettings } from '@lfh/ui/components/organization/terminology-settings';
import { useActiveFacilityLocalization } from '#/composables/facility';

const { data, handleUpdate } = useActiveFacilityLocalization({
  toastActions: true,
});
</script>

<template>
  <Page title="Terminologies" subtitle="Manage facility terminologies">
    <OrganizationTerminologySettings :model-value="data || undefined" @submit="handleUpdate" />
  </Page>
</template>
