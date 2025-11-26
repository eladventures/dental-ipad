<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { AutoForm } from '@lfh/ui/components/data/field';
import { useFormFromItemProps } from '@lfh/sdk/core';
import { useInventoryConfigurationListProps as useItemProps } from '@lfh/sdk/inventory';
import { toast } from '@lfh/ui/components/data/toast';

const positiveMessages = 'Inventory configuration saved';

const { item, ...props } = useFormFromItemProps(useItemProps({}), {
  generateFieldConfig: true,
  onCreated: () => {
    toast.success(positiveMessages);
  },
  onUpdated: () => {
    toast.success(positiveMessages);
  },
  onFailed: (error: any) => {
    toast.error(error.message);
  },
});
</script>

<template>
  <Page title="Inventory Configuration" subtitle="Configure inventory settings and defaults">
    <AutoForm :model-value="item" v-bind="props" />
  </Page>
</template>
