<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps, formatCurrency } from '@lfh/sdk/core';
import { useBillingCreditTransactionListProps as useListProps, CREDIT_TRANSACTION_TYPES_MAP  } from '@lfh/sdk/billing';
import { Badge } from '@lfh/ui/components/ui/badge';

const props = useDataTableFromListProps(
  useListProps({
    populatePersonalDetails: true,
  }),
);  
</script>

<template>
  <Page
    title="Credits"
    subtitle="View and manage credit transactions and balances"
    description="Complete credit management system for tracking financial adjustments - monitor patient credit balances, process credit notes, manage refunds, track payment applications against credits, maintain detailed transaction history, and ensure accurate financial records for accounting purposes"
  >
    <DataTable 
      v-bind="props" 
      export-action 
      refresh-action 
      :headers-classes="{
        createdAt: 'min-w-[150px]',
        branch: 'min-w-[200px]',
      }"
    >
      <template #cell-type="{ item }">
        <Badge :class="CREDIT_TRANSACTION_TYPES_MAP[item.type].class">{{ CREDIT_TRANSACTION_TYPES_MAP[item.type].label }}</Badge>
      </template>
      <template #cell-amount="{ item }">
        <span v-if="item.type === 'credit'">{{ formatCurrency(item.amount) }}</span>
        <span v-if="item.type === 'debit'">({{ formatCurrency(item.amount) }})</span>
      </template>
    </DataTable>
  </Page>
</template>
