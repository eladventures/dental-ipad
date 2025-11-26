<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { usePartnerCommissionListProps as useList } from '@lfh/sdk/billing';

const props = useService(
  useList({
    includeSubject: true,
    type: 'corporate-partner',
    query: {
      'coverages.insurerType': 'corporate-partner',
      'coverages.contract': { $exists: true },
    },
  }),
  { exportRemote: true }
);
props.fieldConfig.items.properties.customer.itemExport = true;
</script>

<template>
  <Page
    title="Company Billings"
    subtitle="View and manage billing for Company coverages"
    description="Comprehensive management system for corporate healthcare plans - configure company insurance policies, set coverage limits, define benefit packages, track corporate account balances, process company-sponsored treatments, and maintain detailed records of all corporate client healthcare arrangements"
  >
    <DataTable
      v-bind="props"
      export-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
