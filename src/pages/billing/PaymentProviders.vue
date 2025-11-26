<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useBillingProviderListProps as useList } from '@lfh/sdk/billing_new';

const props = useService(useList({}));
props.visibleColumns = props.visibleColumns.filter(col => col !== 'config');
</script>

<template>
  <Page
    title="Payment Providers"
    subtitle="Manage payment providers and their integration settings"
    description="Complete payment gateway management system - configure third-party payment processors, set up digital payment channels, manage integration credentials, track transaction processing rates, customize payment provider settings, and ensure seamless financial transactions through multiple payment service providers"
  >
    <DataTable
      v-bind="props"
      create-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
