<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService as useService } from '@lfh/sdk/core';
import { useEmrPatients as useList } from '@lfh/sdk/emr';
import { useRouter } from 'vue-router';

const props = useService(
  useList({
    populatePersonalDetails: true,
    includeAccounts: true,
  }),
);
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.sex.itemImport = true;

const router = useRouter();
props.actions.push({
  name: 'select',
  scope: 'item',
  handler: item => {
    router.push({
      name: 'billing-reports-accounts-details',
      params: { id: item.id },
    });
  },
});
</script>

<template>
  <Page
    title="Patient Accounts"
    subtitle="Review existing records, update details, or add new accounts"
    description="Comprehensive financial account management system - maintain detailed records of all financial accounts, update billing information, track account statuses, manage payment methods, create new client accounts, and ensure accurate financial tracking for all types of healthcare facility accounts"
  >
    <DataTable
      v-bind="props"
      scrollable-table
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
