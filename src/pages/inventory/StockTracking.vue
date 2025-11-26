<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useInventoryTrackerListProps as useListProps } from '@lfh/sdk/inventory';
import { computed } from 'vue';
import { Badge } from '@lfh/ui/components/ui/badge';

const props = defineProps<{
  variantId?: string;
}>();
const query = computed(
  () =>
    props.variantId && {
      sku: props.variantId,
    },
);

const dtprops = useDataTableFromListProps(useListProps({ query }), {
  exportRemote: true,
});
dtprops.fieldConfig.items.properties.variant.itemExport = true;
dtprops.visibleColumns = [
  'createdAt',
  'expiresAt',
  'status',
  'quantity',
  'variant',
  'stockRoom',
  'quantity',
  'status',
];
const statusColorMap: Record<string, { label: string; color: string }> = {
  in_stock: { label: 'Available', color: 'bg-[#7fad33] hover:bg-[#7fad33]/80' },
  low_stock: { label: 'Low on stock', color: 'bg-yellow-500 hover:bg-yellow-500/80' },
  out_of_stock: { label: 'Out of stock', color: 'bg-red-500 hover:bg-red-500/80' },
  expired: { label: 'Expired', color: 'bg-red-500 hover:bg-red-500/80' },
  expiring: { label: 'Expiring', color: 'bg-orange-500 hover:bg-orange-500/80' },
};
</script>

<template>
  <Page
    title="Stock Tracking"
    subtitle="Track the remaining stock level status of each product variant"
    description="Complete inventory monitoring system - monitor real-time product quantities, set stock level alerts, track inventory across multiple locations, identify low-stock items requiring replenishment, analyze inventory movement patterns, receive automated notifications for critical stock levels, and optimize inventory management for efficient healthcare operations"
  >
    <DataTable
      v-bind="dtprops"
      export-action
      delete-action
      refresh-action
      scrollable-table
      :headers-classes="{
        createdAt: 'min-w-[200px]',
        expiresAt: 'min-w-[200px]',
      }"
    >
      <template #cell-status="{ item }">
        <Badge :class="statusColorMap[item.status?.value].color">
          {{ statusColorMap[item.status?.value].label }}
        </Badge>
      </template>
    </DataTable>
  </Page>
</template>
