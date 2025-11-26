<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService } from '@lfh/sdk/core';
import { useBillingGrossProfitReport as useList } from '@lfh/sdk/billing';

const props = useDataTableFromListService(useList({}), { exportRemote: true });
</script>

<template>
  <Page
    title="Gross Profit"
    subtitle="View gross profit for the day"
    description="Comprehensive financial analysis tool for monitoring business performance - calculate revenue minus costs, track daily profitability metrics, analyze profit margins by service category, identify high and low-performing areas, generate detailed profit reports, and gain critical insights into your facility's financial efficiency"
  >
    <DataTable
      v-bind="props"
      export-action
      scrollable-table
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
