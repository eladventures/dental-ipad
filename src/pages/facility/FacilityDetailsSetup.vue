<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { OrganizationDetailsForm } from '@lfh/ui/components/organization/details';
import { useActiveFacility } from '#/composables/facility';
import { useCountries } from '#/composables/fixtures';
import { toFieldConfigOptions } from '#/composables/utils';

const { data, handleUpdate } = useActiveFacility({ toastActions: true });

const countries = toFieldConfigOptions(useCountries());
</script>

<template>
  <Page title="Facility Details" subtitle="Configure your facility information and settings">
    <OrganizationDetailsForm :model-value="data" :countries="countries" @submit="handleUpdate" />
  </Page>
</template>
