<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { usePartnerCommissionListProps as useList } from '@lfh/sdk/billing';

const props = useService(
  useList({
    includeSubject: true,
    type: 'insurance::hmo',
    query: {
      'coverages.insurerType': 'insurance',
      'coverages.insurerSubtype': 'hmo',
      'coverages.contract': { $exists: true },
    },
  }),
  { exportRemote: true }
);
</script>

<template>
  <Page title="HMO Billings" subtitle="View and Manage billing for HMO coverages">
    <DataTable
      v-bind="props"
      export-action
      scrollable-table
      :loading="props.loading"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
