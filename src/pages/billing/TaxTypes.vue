<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useBillingTaxTypeListProps as useList } from '@lfh/sdk/billing';
import { BillingTaxRateForm } from '@lfh/ui/components/billing/tax-rate';

const props = useService(useList());
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;
props.fieldConfig.items.properties.code.itemSearch = true;
props.fieldConfig.items.properties.code.itemSort = true;
</script>

<template>
  <Page
    title="Tax Types"
    subtitle="Configure and manage different types of taxes"
    description="Comprehensive tax configuration system for financial compliance - set up various tax categories and rates, define tax applicability rules for different services or products, ensure proper tax calculation on invoices, manage tax exemptions, maintain compliance with government regulations, and support accurate tax reporting for your healthcare facility"
  >
    <DataTable
      v-bind="props"
      search-local
      sort-local
      create-action
      edit-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
      create-dialog-class="max-w-3xl"
      edit-dialog-class="max-w-3xl"
    >
      <template #create-form="{ submit }">
        <BillingTaxRateForm variant="create" @submit="submit" />
      </template>
      <template #edit-form="{ item, submit }">
        <BillingTaxRateForm variant="edit" :initial-value="item" @submit="submit" />
      </template>
    </DataTable>
  </Page>
</template>
