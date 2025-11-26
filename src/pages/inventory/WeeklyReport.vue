<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService } from '@lfh/sdk/core';
import { useInventoryDailyReport as useList } from '@lfh/sdk/billing';
import { startOfWeek, endOfWeek } from 'date-fns';

const props = useDataTableFromListService(
  useList({
    dateRange: {
      from: startOfWeek(new Date()).getTime(),
      to: endOfWeek(new Date()).getTime(),
    },
  }),
  { exportRemote: true },
);
</script>

<template>
  <Page title="Weekly Inventory Reports" subtitle="View and download weekly inventory reports">
    <DataTable
      class="max-w-[83vw] overflow-x-auto"
      export-action
      v-bind="props"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
