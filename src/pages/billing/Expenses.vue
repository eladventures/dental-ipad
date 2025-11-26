<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useBillingExpenseListProps as useListProps } from '@lfh/sdk/billing';
import { BillingExpenseCreateForm } from '@lfh/ui/components/billing/expense';

const props = useDataTableFromListProps(useListProps({}));
props.fieldConfig.items.properties.expensedAt.itemSort = true;
</script>

<template>
  <Page
    title="Expense List"
    subtitle="Create and manage expenses in your facility"
    description="Complete expense management system for your healthcare facility - record operational costs, categorize expenditures, track payment status, generate expense reports, analyze spending patterns, and maintain accurate financial records for accounting and budget planning purposes"
  >
    <DataTable
      v-bind="props"
      create-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <BillingExpenseCreateForm @submit="submit" />
      </template>
    </DataTable>
  </Page>
</template>
