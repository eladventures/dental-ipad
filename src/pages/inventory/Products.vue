<script setup lang="ts">
import { Avatar, AvatarImage, AvatarFallback } from '@lfh/ui/components/ui/avatar';
import { Badge } from '@lfh/ui/components/ui/badge';
import { Button } from '@lfh/ui/components/ui/button';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { TrendingUp, Pencil } from 'lucide-vue-next';
import { get } from '@vueuse/core';
import Vue3Barcode from 'vue3-barcode';
import { Page } from '@lfh/ui/layouts/page';
import { computed, ref } from 'vue';
import { startCase } from 'lodash-es';
import { toFieldConfigOptions } from '#/composables/utils';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useDataTableFromListProps, useServiceList, useSdk } from '@lfh/sdk/core';
import { useInventoryStockConfigurationListProps as useListProps, useInventoryProductTypeListProps, useInventoryStockRoomListProps } from '@lfh/sdk/inventory';
import { useProducts } from '#/composables/inventory';
import { useRouter } from 'vue-router';
import { useWarehouseQuery } from '#/composables/inventory.warehouses';

const stockRooms = toFieldConfigOptions(useServiceList(useInventoryStockRoomListProps()));
const productTypes = toFieldConfigOptions(useServiceList(useInventoryProductTypeListProps()));

const activeOrganization = useActiveOrganization();

const { warehouse } = useWarehouseQuery({ includeAll: get(activeOrganization)?.isParent });

const props = useDataTableFromListProps(
  useListProps({
    alwaysSellable: true,
    includeRaw: true,
    includeExpiryTracking: true,
    includeMedicineMetadata: true,
    // includeBranchAccess: true,
    imageMaxSize: 200000,
    query: computed(() => ({
      warehouse: warehouse.value,
    }))
  }),
  {
    exportRemote: true,
    importFields: [
      'name',
      'description',
      'productType',
      'initialStock',
      'externalId',
      'barcode',
      'unitCost',
      'unitPrice',
      'sellable',
      'isMedicine',
      'isMedicineDangerous',
    ],
  },
);

props.visibleColumns = props.visibleColumns.filter(column => !['product'].includes(column));
props.fieldConfig.items.properties.name.itemSearch = true;

// Configure stockRoom as a select filter with the available options
props.fieldConfig.items.properties.stockRoom.itemFilter = {
  component: 'select',
  label: 'Stock Room',
  props: {
    options: stockRooms,
    optionValue: 'name',
    optionLabel: 'name',
    clearable: true,
    placeholder: 'Select a stock room'
  }
};

props.fieldConfig.items.properties.productType.itemFilter = {
  component: 'select',
  label: 'Product Type',
  props: {
    options: productTypes,
    optionValue: 'name',
    optionLabel: 'name',
    clearable: true,
    placeholder: 'Select a product type'
  }
};

const router = useRouter();
const sdk = useSdk();
const dataTableRef = ref<any>(null);

// Get the variant service handlers (for actual archive operations)
// We use the variants service for mutations while displaying from stock configurations
const productProps = useProducts({}, {
  enabled: () => false  // Don't fetch data, just get handlers
});

// Archive handler
props.onArchive = async (item) => {
  if (!item?.id) return;
  await sdk.patch('inventory-variants', item.id, { archive: true });
  dataTableRef.value?.triggerRefresh();
};

// Navigation handlers for create and edit
const handleEditClick = (item?: any) => {
  if (item?.id) {
    router.push(`/inventory/product/${item.id}`);
  }
};

const handleCreateClick = () => {
  router.push('/inventory/product');
};
props.actions.push(
  ...[
    {
      name: 'tracking',
      label: 'View Tracking Details',
      icon: TrendingUp,
      scope: 'item',
      handler: item => {
        if (!item?.sku) return;
        router.push({
          name: 'inventory-reports-stock-tracking',
          query: { variant: item.sku },
        });
      },
    },
  ],
);

const getStockStatusColor = (stockStatus: string) => {
  if (stockStatus === 'Available') return 'bg-primary/80 hover:bg-primary/70';
  if (stockStatus === 'Low stock') return 'bg-yellow-500 hover:bg-yellow-600';
  return 'bg-red-500 hover:bg-red-600';
};
</script>

<template>
  <Page
    title="Products"
    subtitle="Manage inventory products and their details"
    description="Comprehensive product management system for healthcare inventories - create and update product records, manage SKUs and barcodes, configure pricing and tax settings, set stock level thresholds, track product categorization, establish supplier relationships, and maintain detailed information for all medical supplies and retail items"
  >
    <DataTable
      ref="dataTableRef"
      v-bind="props"
      import-action
      scrollable-table
      export-action
      :create-action="activeOrganization?.isParent"
      refresh-action
      import-dialog-class="max-w-4xl"
      view-action
      view-dialog-class="max-w-5xl max-h-[90vh]"
      edit-action
      archive-action
      action-on-item-click="view"
      :create-action-handler="handleCreateClick"
      :edit-action-handler="handleEditClick"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #cell-image="{ item }">
        <Avatar class="w-10 h-10">
          <AvatarImage :src="item.image" :alt="item.name" />
          <AvatarFallback>
            {{ item.name?.charAt(0)?.toUpperCase() || 'P' }}
          </AvatarFallback>
        </Avatar>
      </template>
      <template #cell-stockStatus="{ item }">
        <Badge
          class="min-w-[83px] text-center flex items-center justify-center"
          :class="getStockStatusColor(item.stockStatus.label)"
        >
          <span class="text-center">{{ startCase(item.stockStatus.label) || 'Pending' }}</span>
        </Badge>
      </template>
      <template #cell-stock="{ item }">
        <span class="text-sm text-gray-500">
          {{ item.stock }}
        </span>
      </template>

      <template #view-form="{ item }">
        <div class="space-y-6 p-6">
          <!-- Product Header with Image -->
          <div class="flex gap-6 items-start border-b pb-6">
            <Avatar class="w-24 h-24 rounded-lg">
              <AvatarImage :src="item.image" :alt="item.name" />
              <AvatarFallback class="text-2xl rounded-lg">
                {{ item.name?.charAt(0)?.toUpperCase() || 'P' }}
              </AvatarFallback>
            </Avatar>
            <div class="flex-1 space-y-2">
              <h3 class="text-2xl font-semibold">{{ item.name }}</h3>
              <p v-if="item.description" class="text-sm text-gray-600">{{ item.description }}</p>
              <div class="flex gap-2 items-center mt-2">
                <Badge :class="getStockStatusColor(item.stockStatus.label)">
                  {{ startCase(item.stockStatus.label) }}
                </Badge>
                <Badge v-if="item.isMedicine" variant="outline" class="border-blue-200 text-blue-700">
                  Medicine
                </Badge>
                <Badge v-if="item.isMedicineDangerous" variant="outline" class="border-red-200 text-red-700">
                  Dangerous Drug
                </Badge>
              </div>
              <div class="flex gap-4 mt-3 text-sm">
                <div v-if="item.warehouse" class="flex items-center gap-1">
                  <span class="text-gray-500">Warehouse:</span>
                  <span class="font-medium">{{ item.warehouse?.name || item.warehouse }}</span>
                </div>
                <div v-if="item.stockRoom" class="flex items-center gap-1">
                  <span class="text-gray-500">Stock Room:</span>
                  <span class="font-medium">{{ item.stockRoom?.name || item.stockRoom }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Product Details Grid -->
          <div class="grid grid-cols-2 gap-6">
            <!-- Basic Information -->
            <div class="space-y-4">
              <h4 class="font-semibold text-lg border-b pb-2">Basic Information</h4>
              <div class="space-y-3">
                <div v-if="item.productType">
                  <label class="text-xs text-gray-500 uppercase font-medium">Product Type</label>
                  <p class="text-sm mt-1">{{ item.productType?.name || item.productType }}</p>
                </div>
                <div v-if="item.sku">
                  <label class="text-xs text-gray-500 uppercase font-medium">SKU</label>
                  <p class="text-sm mt-1 font-mono">{{ item.sku }}</p>
                </div>
                <div v-if="item.barcode">
                  <label class="text-xs text-gray-500 uppercase font-medium">Barcode</label>
                  <div class="mt-2 flex items-center">
                    <Vue3Barcode
                      :value="item.barcode"
                      :width="1.5"
                      :height="50"
                      :font-size="12"
                      :display-value="true"
                      :margin="0"
                      text-align="left"
                      background="#ffffff"
                    />
                  </div>
                </div>
                <div v-if="item.externalId">
                  <label class="text-xs text-gray-500 uppercase font-medium">External ID</label>
                  <p class="text-sm mt-1 font-mono">{{ item.externalId }}</p>
                </div>
              </div>
            </div>

            <!-- Pricing Information -->
            <div class="space-y-4">
              <h4 class="font-semibold text-lg border-b pb-2">Pricing</h4>
              <div class="space-y-3">
                <div v-if="item.unitCost !== undefined">
                  <label class="text-xs text-gray-500 uppercase font-medium">Unit Cost</label>
                  <p class="text-sm mt-1">₱{{ Number(item.unitCost).toFixed(2) }}</p>
                </div>
                <div v-if="item.unitPrice !== undefined">
                  <label class="text-xs text-gray-500 uppercase font-medium">Unit Price</label>
                  <p class="text-sm mt-1">₱{{ Number(item.unitPrice).toFixed(2) }}</p>
                </div>
                <div v-if="item.unitPrice && item.unitCost">
                  <label class="text-xs text-gray-500 uppercase font-medium">Markup</label>
                  <p class="text-sm mt-1">
                    ₱{{ (Number(item.unitPrice) - Number(item.unitCost)).toFixed(2) }}
                    <span class="text-xs text-gray-500">
                      ({{ ((Number(item.unitPrice) - Number(item.unitCost)) / Number(item.unitCost) * 100).toFixed(1) }}%)
                    </span>
                  </p>
                </div>
                <div>
                  <label class="text-xs text-gray-500 uppercase font-medium">Sellable</label>
                  <p class="text-sm mt-1">{{ item.sellable ? 'Yes' : 'No' }}</p>
                </div>
              </div>
            </div>

            <!-- Stock Information -->
            <div class="space-y-4">
              <h4 class="font-semibold text-lg border-b pb-2">Stock Details</h4>
              <div class="space-y-3">
                <div>
                  <label class="text-xs text-gray-500 uppercase font-medium">Current Stock</label>
                  <p class="text-sm mt-1 font-semibold">{{ item.stock }}</p>
                </div>
                <div v-if="item.initialStock !== undefined">
                  <label class="text-xs text-gray-500 uppercase font-medium">Initial Stock</label>
                  <p class="text-sm mt-1">{{ item.initialStock }}</p>
                </div>
              </div>
            </div>

            <!-- Additional Information -->
            <div class="space-y-4">
              <h4 class="font-semibold text-lg border-b pb-2">Additional Details</h4>
              <div class="space-y-3">
                <div v-if="item.createdAt">
                  <label class="text-xs text-gray-500 uppercase font-medium">Created At</label>
                  <p class="text-sm mt-1">{{ new Date(item.createdAt).toLocaleString() }}</p>
                </div>
                <div v-if="item.updatedAt">
                  <label class="text-xs text-gray-500 uppercase font-medium">Last Updated</label>
                  <p class="text-sm mt-1">{{ new Date(item.updatedAt).toLocaleString() }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex gap-3 border-t pt-4">
            <Button
              variant="default"
              @click="handleEditClick(item)"
            >
              <Pencil class="w-4 h-4 mr-2" />
              Edit Product
            </Button>
            <Button
              variant="outline"
              @click="router.push({
                name: 'inventory-reports-stock-tracking',
                query: { variant: item.sku },
              })"
            >
              <TrendingUp class="w-4 h-4 mr-2" />
              View Stock Tracking
            </Button>
          </div>
        </div>
      </template>
    </DataTable>
  </Page>
</template>
