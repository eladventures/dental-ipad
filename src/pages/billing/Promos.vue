<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useBillingPromoListProps as useList } from '@lfh/sdk/billing';
import { BillingPromoForm } from '@lfh/ui/components/billing/promo';
import { useProducts } from '#/composables/inventory';
import { useServices } from '#/composables/services';
import { toFieldConfigOptions } from '#/composables/utils';

const props = useService(useList());
props.fieldConfig.items.properties.product.itemSearch = true;
props.fieldConfig.items.properties.rewardProductQuantity.renderConfig = { decimals: 0 };
props.fieldConfig.items.properties.productQuantity.renderConfig = { decimals: 0 };

const products = toFieldConfigOptions(useProducts());
const services = toFieldConfigOptions(useServices());
</script>

<template>
  <Page
    title="Promos"
    subtitle="Manage promotional offers and discounts"
    description="Complete promotional campaign management system - create special offers and discounts, configure promotional periods and eligibility rules, track promotional usage, analyze campaign effectiveness, manage multiple concurrent promotions, and design targeted incentives to attract patients and increase service utilization"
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
        <BillingPromoForm :products="products" :services="services" @submit="submit" />
      </template>
      <template #edit-form="{ item, submit }">
        <BillingPromoForm
          :products="products"
          :services="services"
          :initial-value="item"
          @submit="submit"
        />
      </template>
    </DataTable>
  </Page>
</template>
