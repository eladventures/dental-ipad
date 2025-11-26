<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useOrganizationActionCodeListProps as useList } from '@lfh/sdk/actioncodes';
import { GiftCertCreditForm } from '@lfh/ui/components/billing/gift-certs-credit';
import { useRouter } from 'vue-router';
import { Eye } from 'lucide-vue-next';

const props = useService(
  useList({
    templates: true,
    type: 'credit',
  }),
);
props.fieldConfig.items.properties.type.itemFilter = false;
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;
props.fieldConfig.items.properties.limitRefs.renderConfig = {
  stringify: val => val?.name || 'Unnamed',
};

const router = useRouter();
props.actions.push({
  name: 'viewCodes',
  icon: Eye,
  scope: 'item',
  handler: item => {
    if (!item?.code) return;
    router.push({
      name: 'settings-billing-gift-certs',
      params: { template: item.code },
    });
  },
});
</script>

<template>
  <Page title="Gift Certificates (Credit)" subtitle="Manage credit-based gift certificates">
    <DataTable
      v-bind="props"
      create-action
      edit-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <GiftCertCreditForm variant="create" @submit="submit" />
      </template>
      <template #edit-form="{ item, submit }">
        <GiftCertCreditForm :initial-value="item" variant="edit" @submit="submit" />
      </template>
    </DataTable>
  </Page>
</template>
