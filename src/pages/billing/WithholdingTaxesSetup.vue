<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useOrganizationMemberListProps as useListProps } from '@lfh/sdk/organizations';
import { WithholdingTaxForm } from '@lfh/ui/components/billing/withholding-tax';
import { toFieldConfigOptions } from '#/composables/utils';
import { useMembers } from '#/composables/facility';

const props = useDataTableFromListProps(
  useListProps({
    includeWithholdingTax: true,
    query: {
      withholdingTax: { $gt: 0 },
    },
  }),
);
props.fieldConfig.items.properties.name.itemSearch = true;
props.visibleColumns = props.visibleColumns.filter(column => column !== 'roles');
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.withholdingTax.render = (value: number) => {
  return `${value.toFixed(2)}%`;
};

const members = toFieldConfigOptions(useMembers());

props.onCreate = data => props.onUpdate({ id: data.member?.memberId || data.member?.id }, data);
</script>

<template>
  <Page
    title="Withholding Taxes"
    subtitle="Configure and manage withholding tax settings"
    description="Comprehensive tax configuration tool for your healthcare facility - set up withholding tax rates, define tax categories for different service types, establish tax computation rules, ensure compliance with tax regulations, and streamline tax deduction processes for accurate financial reporting"
  >
    <DataTable
      v-bind="props"
      create-action
      edit-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ containerClass, submit }">
        <WithholdingTaxForm :container-class="containerClass" :members="members" @submit="submit" />
      </template>
      <template #edit-form="{ containerClass, item, submit }">
        <WithholdingTaxForm
          :container-class="containerClass"
          :initial-value="{
            member: item,
            withholdingTax: item.withholdingTax,
          }"
          :members="members"
          @submit="submit"
        />
      </template>
    </DataTable>
  </Page>
</template>
