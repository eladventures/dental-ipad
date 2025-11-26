<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService } from '@lfh/sdk/core';
import { useInventoryDailyReport as useList } from '@lfh/sdk/billing';

const props = useDataTableFromListService(useList({}), { exportRemote: true });
</script>

<template>
  <Page title="Daily Inventory Reports" subtitle="View and download daily inventory reports">
    <DataTable
      export-action
      v-bind="props"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
