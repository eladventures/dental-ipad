<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { AutoForm } from '@lfh/ui/components/data/field';
import { useFormFromItemProps } from '@lfh/sdk/core';
import { useBillingConfigurationListProps as useItemProps } from '@lfh/sdk/billing';
import { toast } from '@lfh/ui/components/data/toast';

const { item, ...props } = useFormFromItemProps(useItemProps({}), {
  generateFieldConfig: true,
  onFailed: error => toast.error(`Failed to save configuration. ${error.message}`),
  onCreated: () => toast.success('Configuration created successfully'),
  onUpdated: () => toast.success('Configuration updated successfully'),
});

props.fieldConfig.properties.revenueQuota.input.component = 'input';
props.fieldConfig.properties.revenueQuota.input.props ||= {};
props.fieldConfig.properties.revenueQuota.input.props.type = 'number';
props.fieldConfig.properties.requireInvoiceOr.input.hideLabel = true;
props.fieldConfig.properties.enableSequentialInvoiceTransactionNo.input.hideLabel = true;
props.fieldConfig.properties.enableSequentialVoidTransactionNo.input.hideLabel = true;
props.fieldConfig.properties.enableSequentialReturnTransactionNo.input.hideLabel = true;
props.fieldConfig.properties.allowPriceEditing.input.hideLabel = true;
props.fieldClasses = {
  revenueQuota: 'w-[400px]',
};
</script>

<template>
  <Page
    title="Billing Configuration"
    subtitle="Configure billing settings and defaults"
    description="Comprehensive billing system configuration dashboard - customize invoice templates, set default payment terms, configure tax calculation rules, define receipt numbering formats, establish billing policies, set up automated billing processes, and ensure your facility's financial operations are properly configured to meet your specific requirements"
  >
    <p class="text-sm text-gray-500">
      <b>Revenue Qouta</b> is the ideal amount of revenue that the facility should generate in per
      month.
    </p>
    <AutoForm :model-value="item" v-bind="props" />
  </Page>
</template>
