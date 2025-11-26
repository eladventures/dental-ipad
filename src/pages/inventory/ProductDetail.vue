<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Page } from '@lfh/ui/layouts/page';
import { ProductForm } from '@lfh/ui/components/inventory/product';
import { Button } from '@lfh/ui/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@lfh/ui/components/ui/tabs';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@lfh/ui/components/ui/resizable';
import { SearchMenu } from '@lfh/ui/components/data/search';
import { Label } from '@lfh/ui/components/ui/label';
import { Input } from '@lfh/ui/components/ui/input';
import { Badge } from '@lfh/ui/components/ui/badge';
import { ArrowLeft } from 'lucide-vue-next';
import { toast } from '@lfh/ui/components/data/toast';
import type { AcceptableOptions } from '@lfh/ui/components/data/search';
import { toFieldConfigOptions } from '#/composables/utils';
import { useServiceList, useSdk } from '@lfh/sdk/core';
import {
  useInventoryStockRoomListProps,
  useInventoryProductTypeListProps,
  useInventoryStockConfiguration,
  useInventoryStockConfigurations
} from '@lfh/sdk/inventory';
import { useMedicineListProps } from '@lfh/sdk/medicines';
import { useSuppliers, useProducts } from '#/composables/inventory';
import { useInventoryStocks } from '#/composables/inventory.stocks';
import { useActiveOrganizationChildren } from '#/composables/organizations';
import { useActiveFacilityAllBranches } from '#/composables/facility';

const activeTab = ref('product');
const { items: activeOrganizationChildrenItems } = useActiveOrganizationChildren();

const activeOrganizationIsParent = computed(() => !!activeOrganizationChildrenItems.value?.length);

// Branch configuration form state
const selectedWarehouses = ref<any[]>([]);

// Warehouse-specific stock configurations (1:1 mapping)
const warehouseStockConfigs = ref<Array<{
  warehouse: { id: string; name: string };
  stockRoom: string | null;
  initialStockCount: number;
  availableStockRooms: string[];
}>>([]);

const props = defineProps<{
  id?: string;
}>();

const router = useRouter();
const sdk = useSdk();

const isEditMode = computed(() => !!props.id);
const title = computed(() => isEditMode.value ? 'Edit Product' : 'Create New Product');

// Data options
const stockRooms = toFieldConfigOptions(useServiceList(useInventoryStockRoomListProps()));
const suppliersopts = toFieldConfigOptions(useSuppliers());
const productTypes = toFieldConfigOptions(useServiceList(useInventoryProductTypeListProps()));
const medicines = toFieldConfigOptions(useServiceList(useMedicineListProps({ cache: false })));
// const facilities = toFieldConfigOptions(useServiceList(useOrganizationBranchListProps()));
const facilities = toFieldConfigOptions(useActiveFacilityAllBranches(undefined, { includeParentAndSiblings: true }));

// Product handlers
const productProps = useProducts({}, {
  enabled: () => false  // Don't fetch data, just get handlers
});

// Stock handlers
const { handleCreateBatch: createStockBatch } = useInventoryStocks();

// Form state
const formRef = ref();

// Fetch stock configuration using the composable
const { item: product, getting: isLoading } = useInventoryStockConfiguration(
  computed(() => props.id),
);

// Fetch all stock configurations for this variant (across all warehouses)
const stockConfigResult = useInventoryStockConfigurations({
  query: {
    variant: props.id,
    warehouse: { $exists: true }, // Override the default warehouse filter to get all warehouses
    $populate: {
      stock: {
        service: 'inventory-stocks',
        localKey: 'id',
        method: 'findOne',
      },
      warehouse: {
        method: 'findOne',
        service: 'organizations',
        localKey: 'warehouse',
        foreignKey: 'id',
      },
    },
  }
});

const { items: stockConfigurations } = stockConfigResult;
const refetchStockConfigurations = () => stockConfigResult.listItems();

// Watch for warehouse selection changes and fetch stock rooms for each warehouse
watch(selectedWarehouses, async (newWarehouses, oldWarehouses) => {
  // Find newly added warehouses
  const oldIds = (oldWarehouses || []).map((w: any) => w.id);
  const newlyAdded = (newWarehouses || []).filter((w: any) => !oldIds.includes(w.id));

  // Find removed warehouses
  const newIds = (newWarehouses || []).map((w: any) => w.id);
  const removed = (oldWarehouses || []).filter((w: any) => !newIds.includes(w.id));

  // Remove configs for removed warehouses
  if (removed.length > 0) {
    const removedIds = removed.map((w: any) => w.id);
    warehouseStockConfigs.value = warehouseStockConfigs.value.filter(
      config => !removedIds.includes(config.warehouse.id)
    );
  }

  // Add configs for newly added warehouses and fetch their stock rooms
  for (const warehouse of newlyAdded) {
    try {
      // Fetch organization data to get stock rooms
      const org = await sdk.get('organizations', {
        id: warehouse.id,
        $select: ['id', 'name', 'configInventory'],
      });

      const stockRooms = org?.configInventory?.stockRooms || [];

      // Add to configs
      warehouseStockConfigs.value.push({
        warehouse: {
          id: warehouse.id,
          name: warehouse.name || org?.name || warehouse.id
        },
        stockRoom: null,
        initialStockCount: 0,
        availableStockRooms: stockRooms
      });
    } catch (error) {
      console.error(`Failed to fetch stock rooms for warehouse ${warehouse.id}:`, error);
      toast.error(`Failed to load stock rooms for ${warehouse.name}`);
    }
  }
}, { deep: true });

const initialValue = computed(() => {
  if (!product.value) return {};

  const data = { ...product.value } as any;

  // Keep reference to raw data before deleting
  const raw = data.raw;

  // Remove internal fields that shouldn't go to the form
  delete data.raw;
  delete data.$populated;

  // Map SDK field names to ProductForm expected field names
  const mappedData: any = {
    ...data,
    // Map initialStock (SDK) -> initialStockCount (Form)
    initialStockCount: data.initialStock || data.stock || 0,
    // Map manufacturer object -> manufacturerName string
    manufacturerName: data.manufacturer?.name || data.manufacturer,
    // Map distributor object -> distributorName string
    distributorName: data.distributor?.name || data.distributor,
    // Medicine metadata fields
    genericName: data.medicineGenericName,
    din: data.medicineDIN,
    strength: data.medicineStrength,
    // Medicine field - check if we have medicine data from the raw populated variant
    medicine: raw?.$populated?.variant?.$populated?.medicine || null,
  };

  // Only include productType if it has a value
  if (data.productType) {
    mappedData.productType = data.productType?.name ? data.productType : { name: data.productType };
  }

  // Only include stockRoom if it has a value (for edit mode)
  if (data.stockRoom) {
    mappedData.stockRoom = data.stockRoom?.name ? data.stockRoom : { name: data.stockRoom };
  }

  // Clean up the original fields that were mapped
  delete mappedData.initialStock;
  delete mappedData.stock;
  delete mappedData.manufacturer;
  delete mappedData.distributor;
  delete mappedData.medicineGenericName;
  delete mappedData.medicineDIN;
  delete mappedData.medicineStrength;
  // Remove stockRoom from spread if it wasn't explicitly set above
  if (!data.stockRoom) {
    delete mappedData.stockRoom;
  }

  return mappedData;
});

const handleSubmit = async (data: any) => {
  try {
    if (isEditMode.value && product.value) {
      // For updates, we need a variant object with an id/sku field
      // The product.value.id is actually the variant SKU from the field mapping
      const variantRef = {
        sku: (product.value as any).id,
        id: (product.value as any).id
      };

      // Remove fields that are not allowed for variant updates
      const updateData = { ...data };
      delete updateData.stockRoom;
      delete updateData.initialStockCount;
      delete updateData.facilities;

      // Update the variant
      await productProps.handleUpdate(variantRef, updateData);
      toast.success('Product updated successfully');
    } else {
      // Create new product
      const createData = { ...data };
      
      // Ensure stockRoom is a string (get .name if it's an object, or set to Default)
      if (typeof createData.stockRoom === 'object' && createData.stockRoom !== null) {
        createData.stockRoom = createData.stockRoom.name;
      } else if (!createData.stockRoom) {
        createData.stockRoom = 'Default';
      }
      
      await productProps.handleCreate(createData);
      toast.success('Product created successfully');
      router.push('/inventory/products');
    }
  } catch (error: any) {
    toast.error(error.message || `Failed to ${isEditMode.value ? 'update' : 'create'} product`);
  }
};

const handleCancel = () => {
  router.push('/inventory/products');
};

const handleSaveStocks = async () => {
  try {
    // Validate that all warehouses have stock rooms selected
    const invalidConfigs = warehouseStockConfigs.value.filter(config => !config.stockRoom);
    if (invalidConfigs.length > 0) {
      toast.error('Please select a stock room for all warehouses');
      return;
    }

    if (warehouseStockConfigs.value.length === 0) {
      toast.error('Please select at least one warehouse');
      return;
    }

    console.info('Stocks to save:', warehouseStockConfigs.value);

    // Prepare stock data for batch creation (1:1 mapping)
    const stocksData = warehouseStockConfigs.value.map(config => ({
      variant: props.id,
      stockRoom: config.stockRoom,
      warehouse: config.warehouse.id,
      initialStockCount: config.initialStockCount || 0,
    }));

    console.info('Creating stocks with data:', stocksData);

    // Create stocks using batch creation with duplicate detection
    const result = await createStockBatch(stocksData);

    console.info('Batch creation result:', result);

    // Show appropriate success messages based on results
    const messages: string[] = [];

    if (result.summary.created > 0) {
      messages.push(`${result.summary.created} stock(s) created successfully`);
    }

    if (result.summary.duplicates > 0) {
      messages.push(`${result.summary.duplicates} stock(s) already exist and were skipped`);
    }

    if (result.summary.errors > 0) {
      messages.push(`${result.summary.errors} stock(s) failed to create`);
      // Log errors for debugging
      result.errors.forEach((error: any) => {
        console.error('Stock creation error:', error._message, error._data);
      });
    }

    // Display combined message
    if (messages.length > 0) {
      if (result.summary.errors > 0) {
        toast.warning(messages.join('. '));
      } else if (result.summary.duplicates > 0 && result.summary.created === 0) {
        toast.info(messages.join('. '));
      } else {
        toast.success(messages.join('. '));
      }
    }

    // Clear form
    handleClearForm();

    // Refetch stock configurations
    refetchStockConfigurations();
  } catch (error: any) {
    console.error('Failed to create stocks:', error);
    toast.error(error.message || 'Failed to create stocks');
  }
};

const handleClearForm = () => {
  selectedWarehouses.value = [];
  warehouseStockConfigs.value = [];
};

const removeWarehouseConfig = (index: number) => {
  // Remove from configs
  const removed = warehouseStockConfigs.value.splice(index, 1)[0];

  // Also remove from selectedWarehouses to keep them in sync
  if (removed) {
    const warehouseIndex = selectedWarehouses.value.findIndex(
      (w: any) => w.id === removed.warehouse.id
    );
    if (warehouseIndex !== -1) {
      selectedWarehouses.value.splice(warehouseIndex, 1);
    }
  }
};
</script>

<template>
  <Page
    :title="title"
    subtitle="Configure product details, pricing, inventory settings, and supplier information"
    class="flex h-screen flex-col"
  >
    <template #header-actions>
      <Button variant="outline" @click="handleCancel">
        <ArrowLeft class="mr-2 h-4 w-4" />
        Back to Products
      </Button>
    </template>

    <div class="flex-1 overflow-hidden">
      <!-- Tabs for edit mode -->
      <Tabs v-if="isEditMode && !isLoading" v-model="activeTab" class="h-full flex flex-col">
        <TabsList class="mb-6 flex-shrink-0 grid grid-cols-2 lg:w-[400px] mx-auto">
          <TabsTrigger value="product" class="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Product Details
          </TabsTrigger>
          <TabsTrigger value="branches" class="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Stock Management
          </TabsTrigger>
        </TabsList>

        <TabsContent value="product" class="flex-1 overflow-y-auto">
          <ProductForm
            ref="formRef"
            :key="`product-${props.id || 'new'}`"
            variant="edit"
            :suppliers="suppliersopts"
            :product-types="productTypes"
            :stock-rooms="stockRooms"
            :medicines="medicines"
            :facilities="facilities"
            :initial-value="initialValue"
            container-class="space-y-6"
            @submit="handleSubmit"
          />
        </TabsContent>

        <TabsContent value="branches" class="flex-1 overflow-hidden">
          <ResizablePanelGroup v-if="!isLoading && product?.id" :key="`panel-${product.id}`" direction="horizontal" class="h-full w-full">
            <!-- Left Panel: Product Information -->
            <ResizablePanel :default-size="30" :min-size="20" :max-size="50">
              <div class="h-full overflow-y-auto pr-4">
                <div class="space-y-4">
                  <h3 class="text-lg font-semibold">Product Information</h3>
                  <div class="space-y-3">
                    <div v-if="product?.name" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Product Name</label>
                      <p class="text-sm">{{ product.name }}</p>
                    </div>

                    <div v-if="product?.sku" class="space-y-2">
                      <label class="text-sm font-medium text-muted-foreground">SKU</label>
                      <p class="text-sm mb-2">{{ product.sku }}</p>
                    </div>

                    <div v-if="product?.barcode" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Barcode</label>
                      <p class="text-sm">{{ product.barcode }}</p>
                    </div>

                    <div v-if="product?.description" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Description</label>
                      <p class="text-sm">{{ product.description }}</p>
                    </div>

                    <div v-if="product?.productType" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Product Type</label>
                      <p class="text-sm">{{ typeof product.productType === 'object' ? product.productType.name : product.productType }}</p>
                    </div>

                    <div v-if="product?.brand" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Brand</label>
                      <p class="text-sm">{{ product.brand }}</p>
                    </div>

                    <div v-if="product?.manufacturer" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Manufacturer</label>
                      <p class="text-sm">{{ typeof product.manufacturer === 'object' ? product.manufacturer.name : product.manufacturer }}</p>
                    </div>

                    <div v-if="product?.distributor" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Distributor</label>
                      <p class="text-sm">{{ typeof product.distributor === 'object' ? product.distributor.name : product.distributor }}</p>
                    </div>

                    <div v-if="product?.genericName" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Generic Name</label>
                      <p class="text-sm">{{ product.genericName }}</p>
                    </div>

                    <div v-if="product?.strength" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Strength</label>
                      <p class="text-sm">{{ product.strength }}</p>
                    </div>

                    <div v-if="product?.din" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">DIN</label>
                      <p class="text-sm">{{ product.din }}</p>
                    </div>

                    <div v-if="product?.unitPrice" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Unit Price</label>
                      <p class="text-sm">{{ product.unitPrice }}</p>
                    </div>

                    <div v-if="product?.unitCost" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Unit Cost</label>
                      <p class="text-sm">{{ product.unitCost }}</p>
                    </div>

                    <div v-if="product?.stock !== undefined" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Current Stock</label>
                      <p class="text-sm">{{ product.stock }}</p>
                    </div>

                    <div v-if="product?.reorderLevel !== undefined" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Reorder Level</label>
                      <p class="text-sm">{{ product.reorderLevel }}</p>
                    </div>

                    <div v-if="product?.stockRoom" class="space-y-1">
                      <label class="text-sm font-medium text-muted-foreground">Stock Room</label>
                      <p class="text-sm">{{ typeof product.stockRoom === 'object' ? product.stockRoom.name : product.stockRoom }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </ResizablePanel>

            <ResizableHandle with-handle />

            <!-- Right Panel: Branch Management -->
            <ResizablePanel :default-size="70" :min-size="50" :max-size="80">
              <div class="h-full overflow-y-auto pl-4">
                <div class="space-y-6">
                  <template v-if="activeOrganizationIsParent">
                    <div>
                      <h3 class="text-lg font-semibold">Stocks</h3>
                      <p class="text-sm text-muted-foreground mb-6">
                        Manage stocks for this product across different stock rooms and warehouses.
                      </p>
                    </div>

                    <!-- Stock Management Form -->
                    <form class="space-y-4">
                      <!-- Warehouse Selection -->
                      <div class="space-y-2">
                        <Label for="warehouses" class="text-sm font-medium">
                          Warehouses
                        </Label>
                        <SearchMenu
                          v-model="selectedWarehouses"
                          :options="facilities as AcceptableOptions"
                          placeholder="Select warehouses..."
                          option-label="name"
                          option-value="id"
                          multiple
                          clearable
                          return-object
                          class="w-full"
                        />
                        <p class="text-xs text-muted-foreground">
                          Select warehouses to add stock configurations
                        </p>
                      </div>

                      <!-- Warehouse Stock Configurations (Inline) -->
                      <div v-if="warehouseStockConfigs.length > 0" class="space-y-3">
                        <Label class="text-sm font-medium">Stock Configurations</Label>

                        <div
                          v-for="(config, index) in warehouseStockConfigs"
                          :key="config.warehouse.id"
                          class="border rounded-lg p-4 space-y-3"
                        >
                          <!-- Warehouse Name Header -->
                          <div class="flex items-center justify-between">
                            <Badge variant="secondary">{{ config.warehouse.name }}</Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              @click="removeWarehouseConfig(index)"
                            >
                              Remove
                            </Button>
                          </div>

                          <div class="grid grid-cols-2 gap-3">
                            <!-- Stock Room Dropdown -->
                            <div class="space-y-2">
                              <Label>Stock Room</Label>
                              <SearchMenu
                                v-model="config.stockRoom"
                                :options="config.availableStockRooms.map((sr: string) => ({ name: sr }))"
                                placeholder="Select stock room..."
                                option-label="name"
                                option-value="name"
                                class="w-full"
                              />
                            </div>

                            <!-- Initial Stock Count -->
                            <div class="space-y-2">
                              <Label>Initial Stock Count</Label>
                              <Input
                                v-model.number="config.initialStockCount"
                                type="number"
                                min="0"
                                placeholder="0"
                                class="w-full"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- Action Buttons -->
                      <div class="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" @click="handleClearForm">
                          Clear
                        </Button>
                        <Button
                          type="button"
                          :disabled="!warehouseStockConfigs.some((c: any) => c.stockRoom)"
                          @click="handleSaveStocks"
                        >
                          Add Stocks
                        </Button>
                      </div>
                    </form>
                  </template>

                  <!-- Existing Stocks List -->
                  <div>
                    <div class="flex items-center gap-2 mb-3">
                      <h4 class="text-sm font-semibold">Existing Stocks</h4>
                      <Badge variant="secondary">
                        Total: {{ stockConfigurations?.length || 0 }} stock(s)
                      </Badge>
                    </div>

                    <!-- Empty State -->
                    <div v-if="!stockConfigurations || stockConfigurations.length === 0" class="text-sm text-muted-foreground">
                      No stocks found for this product.
                    </div>

                    <!-- Configuration Cards - More Compact -->
                    <div v-else class="space-y-2">
                      <div
                        v-for="config in stockConfigurations"
                        :key="config.id"
                        class="border rounded p-3 hover:border-primary/50 transition-colors group"
                      >
                        <div class="flex items-start gap-3">
                          <div class="grid grid-cols-3 gap-3 flex-1">
                            <!-- Branch (Warehouse) -->
                            <div>
                              <label class="text-xs text-muted-foreground">Branch</label>
                              <p class="text-sm font-medium">{{ config.warehouse?.name || 'N/A' }}</p>
                            </div>

                            <!-- Stock Room -->
                            <div>
                              <label class="text-xs text-muted-foreground">Stock Room</label>
                              <p class="text-sm font-medium">{{ config.stockRoom?.name || 'Default' }}</p>
                            </div>

                            <!-- Stock Count -->
                            <div>
                              <label class="text-xs text-muted-foreground">Stock</label>
                              <p class="text-sm font-medium">{{ config.stock || 0 }}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </TabsContent>
      </Tabs>

      <!-- No tabs for create mode -->
      <ProductForm
        v-if="!isEditMode && !isLoading"
        ref="formRef"
        :key="`product-${props.id || 'new'}`"
        variant="create"
        :suppliers="suppliersopts"
        :product-types="productTypes"
        :stock-rooms="stockRooms"
        :medicines="medicines"
        :facilities="facilities"
        :initial-value="initialValue"
        container-class="space-y-6"
        @submit="handleSubmit"
      />
    </div>
  </Page>
</template>
