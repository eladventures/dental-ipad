<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useBillingPaymentMethodListProps as useList } from '@lfh/sdk/billing';
import { CreateBillingPaymentMethodForm } from '@lfh/ui/components/billing/payment-method';

const props = useService(useList(), {
  select: item => ({
    ...item,
    label: item.name,
  }),
  parseCreate: item => ({
    ...item,
    name: item.label,
  }),
});
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;
props.fieldConfig.items.properties.code.itemSearch = true;
props.fieldConfig.items.properties.code.itemSort = true;
</script>

<template>
  <Page
    title="Payment Methods"
    subtitle="Manage payment methods accepted in your facility"
    description="Comprehensive payment method configuration system - set up accepted payment options like cash, credit cards, digital wallets, bank transfers, and insurance plans; customize payment processing workflows for each method; track payment method usage statistics; and ensure your facility provides convenient payment options for all patients and clients"
  >
    <DataTable
      v-bind="props"
      search-local
      sort-local
      create-action
      delete-action
      create-dialog-class="max-w-3xl"
      edit-dialog-class="max-w-3xl"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <CreateBillingPaymentMethodForm @submit="submit" />
      </template>
    </DataTable>
  </Page>
</template>
