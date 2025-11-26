<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { usePartnerCommissionListProps as useList } from '@lfh/sdk/billing';

const props = useService(
  useList({
    includeSubject: true,
    type: 'insurance::government',
    query: {
      'coverages.insurerType': 'insurance',
      'coverages.insurerSubtype': 'government',
      'coverages.contract': { $exists: true },
    },
  }),
  { exportRemote: true }
);
props.fieldConfig.items.properties.customer.itemExport = true;
</script>

<template>
  <Page title="Government Billings" subtitle="View and manage billing for Government's coverages">
    <DataTable
      v-bind="props"
      export-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
