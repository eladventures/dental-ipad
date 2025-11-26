<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useBillingAgtListProps as useListProps } from '@lfh/sdk/billing';

const props = useDataTableFromListProps(useListProps({}), { exportRemote: true });
</script>

<template>
  <Page
    title="Accumulated Grand Total"
    subtitle="View accumulated sales totals and financial summaries"
  >
    <DataTable
      class="max-w-[83vw] overflow-x-auto"
      v-bind="props"
      export-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
