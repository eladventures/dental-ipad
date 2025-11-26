<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useBillingReadingListProps as useListProps } from '@lfh/sdk/billing';

const props = useDataTableFromListProps(useListProps({}), {
  exportRemote: true,
});
</script>

<template>
  <Page
    title="Sales Summary Report"
    subtitle="View and manage sales summary report"
    description="Comprehensive financial reporting tool for revenue analysis - generate detailed summaries of sales performance, analyze revenue by product or service category, track sales trends over time, compare performance across periods, export financial data for accounting purposes, and gain actionable insights into your facility's financial health"
  >
    <DataTable
      class="max-w-[83vw] overflow-x-auto"
      v-bind="props"
      create-action
      export-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
