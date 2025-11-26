<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useEmrFormTemplateListProps as useList } from '@lfh/sdk/emr';
import { EmrFormTemplateForm } from '@lfh/ui/components/emr/forms';

const props = useService(useList(), {
  select: item => ({
    ...item,
    hideFacilityHeader: item.config?.disableClinicHeader,
    hidePatientHeader: item.config?.disablePatientHeader,
    hideTemplateNameHeader: item.config?.disableTemplateNameHeading,
    hideCreatorSignature: item.config?.enableLoggedInUserFooter,
  }),
  parseCreate: item => ({
    ...item,
    config: {
      disableClinicHeader: !!item.hideFacilityHeader,
      disablePatientHeader: !!item.hidePatientHeader,
      disableTemplateNameHeading: !!item.hideTemplateNameHeader,
      enableLoggedInUserFooter: !!item.hideCreatorSignature,
    },
  }),
});
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;
props.fieldConfig.items.properties.type.itemFilter = true;
</script>

<template>
  <Page title="Form Templates" subtitle="Manage and customize form templates for your facility">
    <DataTable
      v-bind="props"
      action-on-item-click="edit"
      create-dialog-class="min-w-[70vw]"
      edit-dialog-class="min-w-[70vw]"
      create-action
      edit-action
      archive-action
      :archive-enabled="v => v?.status === 'active'"
      restore-action
      :restore-enabled="v => v?.status === 'archived'"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ containerClass, submit }">
        <EmrFormTemplateForm :container-class="containerClass" @submit="submit" />
      </template>
      <template #edit-form="{ item, containerClass, submit }">
        <EmrFormTemplateForm
          :container-class="containerClass"
          :initial-value="props.select(item)"
          @submit="submit"
        />
      </template>
    </DataTable>
  </Page>
</template>
