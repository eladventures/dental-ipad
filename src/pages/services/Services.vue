<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, useSdk } from '@lfh/sdk/core';
import { useServicesListProps as useList } from '@lfh/sdk/services';

const router = useRouter();
const sdk = useSdk();
const dataTableRef = ref<any>(null);

const props = useService(
  useList({
    includeRaw: true,
    includeQueueing: true,
    includeFormTemplates: true,
    includeConsentForms: true,
  }),
);
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;
props.fieldConfig.items.properties.name.itemImport = true;

// Archive handler
props.onArchive = async (item) => {
  if (!item?.id) return;
  await sdk.patch('services', item.id, { archive: true });
  dataTableRef.value?.triggerRefresh();
};

// Navigation handlers for create and edit
const handleEditClick = (item?: any) => {
  if (item?.id) {
    router.push(`/settings/service/${item.id}`);
  }
};

const handleCreateClick = () => {
  router.push('/settings/service');
};
</script>

<template>
  <Page
    title="Services"
    subtitle="Manage your facility's services and procedures"
    description="Comprehensive healthcare service management system - configure medical procedures and treatments offered by your facility, set pricing and duration parameters, organize services by specialty or department, manage provider assignments, track service utilization statistics, update procedure codes, and maintain complete documentation of all available healthcare offerings"
  >
    <DataTable
      ref="dataTableRef"
      v-bind="props"
      create-action
      edit-action
      archive-action
      import-action
      action-on-item-click="edit"
      :create-action-handler="handleCreateClick"
      :edit-action-handler="handleEditClick"
    />
  </Page>
</template>
