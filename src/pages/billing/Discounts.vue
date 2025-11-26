<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useBillingDiscountTypeProps as useList } from '@lfh/sdk/billing';
import { BillingDiscountForm } from '@lfh/ui/components/billing/discounts';
import { useProducts } from '#/composables/inventory';
import { useServices } from '#/composables/services';
import { toFieldConfigOptions } from '#/composables/utils';

const props = useService(useList());
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;
props.fieldConfig.items.properties.code.itemSearch = true;
props.fieldConfig.items.properties.code.itemSort = true;
props.fieldConfig.items.properties.limitRefs.renderConfig = {
  stringify: val => val?.name,
};

const products = toFieldConfigOptions(useProducts());
const services = toFieldConfigOptions(useServices());
</script>

<template>
  <Page title="Discounts" subtitle="View and manage discounts">
    <DataTable
      v-bind="props"
      search-local
      sort-local
      create-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ containerClass, submit }">
        <BillingDiscountForm
          variant="create"
          :container-class="containerClass"
          :products="products"
          :services="services"
          @submit="submit"
        />
      </template>
    </DataTable>
  </Page>
</template>
