<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useOrganizationActionCodeListProps as useList } from '@lfh/sdk/actioncodes';
import { GiftCertDiscountForm } from '@lfh/ui/components/billing/gift-certs-discount';
import { useRouter } from 'vue-router';
import { Eye } from 'lucide-vue-next';
import { useProducts } from '#/composables/inventory';
import { useServices } from '#/composables/services';
import { toFieldConfigOptions } from '#/composables/utils';

const props = useService(
  useList({
    templates: true,
    type: 'discount',
  }),
);
props.fieldConfig.items.properties.type.itemFilter = false;
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;
props.fieldConfig.items.properties.limitRefs.renderConfig = {
  stringify: val => val?.name || 'Unnamed',
};

const router = useRouter();
props.actions.push({
  name: 'viewCodes',
  icon: Eye,
  scope: 'item',
  handler: item => {
    if (!item?.code) return;
    router.push({
      name: 'settings-billing-gift-certs',
      params: { template: item.code },
    });
  },
});
const products = toFieldConfigOptions(useProducts());
const services = toFieldConfigOptions(useServices());
</script>

<template>
  <Page title="Gift Certificates (Discount)" subtitle="Manage discount-based gift certificates">
    <DataTable
      v-bind="props"
      create-action
      edit-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <GiftCertDiscountForm
          variant="create"
          :products="products"
          :services="services"
          @submit="submit"
        />
      </template>
      <template #edit-form="{ item, submit }">
        <GiftCertDiscountForm
          variant="edit"
          :initial-value="item"
          :products="products"
          :services="services"
          @submit="submit"
        />
      </template>
    </DataTable>
  </Page>
</template>
