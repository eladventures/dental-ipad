import type { MaybeRef } from 'vue';
import { useServiceItems } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { fromRawData } from './utils';

// Calculate stock status based on quantity and reorder level
function getStockStatus(quantity: number, reorderLevel: number = 0): string {
  if (quantity <= 0) return 'Out of Stock';
  if (quantity <= reorderLevel) return 'Low Stock';
  return 'In Stock';
}

// Read data - transform from stock configuration with populated data
export function fromRawStockConfiguration(data: any) {
  const obj: any = fromRawData(
    [
      // Use variant SKU as ID, fallback to variant if populated data not available
      ['id', '$populated.variant.sku'],
      ['id', 'variant'], // fallback
      
      // Variant fields from populated data
      ['name', '$populated.variant.name'],
      ['image', '$populated.variant.picURL'],
      ['unitCost', '$populated.variant.unitCost'],
      ['unitPrice', '$populated.variant.unitPrice'],
      ['unit', '$populated.variant.unit'],
      ['barcode', '$populated.variant.barcode'],
      ['description', '$populated.variant.description'],
      ['productType', '$populated.variant.productType'],
      ['sellable', '$populated.variant.sellable'],
      ['onlineSellable', '$populated.variant.onlineSellable'],
      ['taxExempt', '$populated.variant.taxExempt'],
      ['isMedicine', '$populated.variant.isMedicine'],
      ['isMedicineDangerous', '$populated.variant.isMedicineDangerous'],
      ['genericName', '$populated.variant.metadata.medicineGenericName'],
      ['din', '$populated.variant.metadata.medicineDIN'],
      ['strength', '$populated.variant.metadata.medicineStrength'],
      ['manufacturerName', '$populated.variant.metadata.manufacturer'],
      ['manufacturerCode', '$populated.variant.metadata.manufacturerCode'],
      ['manufacturerProductCode', '$populated.variant.metadata.manufacturerProductCode'],
      ['distributorName', '$populated.variant.metadata.distributor'],
      ['distributorCode', '$populated.variant.metadata.distributorCode'],
      ['distributorProductCode', '$populated.variant.metadata.distributorProductCode'],
      ['suppliers', '$populated.variant.suppliers'],
      
      // Stock configuration fields
      ['stockRoom'],
      ['reorderLevel'],
      ['expirationThreshold'],
      ['quantityThreshold'],
      
      // Stock fields from populated data
      ['currentStock', '$populated.stock.quantity'],
      ['stockQuantity', '$populated.stock.quantity'],
      
      // Coverage data if populated
      ['coverages', '$populated.coverages'],
    ],
    data,
  );

  // Calculate stock status
  if (obj.currentStock !== undefined && obj.reorderLevel !== undefined) {
    obj.stockStatus = getStockStatus(obj.currentStock || 0, obj.reorderLevel || 0);
  }

  return obj;
}

// Write data for creating/updating stock configurations
function parseData(data: any) {
  const obj: any = fromRawData(
    [
      ['variant'],
      ['stockRoom'],
      ['reorderLevel'],
      ['expirationThreshold'],
      ['quantityThreshold'],
    ],
    data,
  );
  return obj;
}

function parseCreate(data: any) {
  if (!data) return data;
  data = parseData(data);
  return data;
}

function parseUpdate(data: any, item: any) {
  if (!data) return data;
  data = parseData(data);
  return data;
}

export function useStockConfigurations(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(fromRawStockConfiguration(data));
  
  const activeOrganization = useActiveOrganization();
  
  // Cache invalidation on mutations
  opts.onCreated = (item, ctx) => {
    ctx.invalidateCache(['inventory-stock-configurations', 'inventory-stocks', 'inventory-variants']);
  };
  opts.onUpdated = (item, ctx) => {
    ctx.invalidateCache(['inventory-stock-configurations', 'inventory-stocks', 'inventory-variants']);
  };
  
  opts.parseCreate = data => {
    data = parseCreateFn(data);
    data = parseCreate(data);
    return data;
  };
  
  opts.parseUpdate = (data, item) => {
    data = parseUpdateFn(data, item);
    data = parseUpdate(data, item);
    return data;
  };

  const internalFilter = computed(() => {
    const f: any = {
      ...get(filter),
      warehouse: activeOrganization.value?.id,
    };
    
    // Always populate variant data
    f.$populate ||= {};
    f.$populate.variant = {
      service: 'inventory-variants',
      localKey: 'variant',
      foreignKey: 'sku',
      warehouse: activeOrganization.value?.id,
    };
    
    // Optionally populate stock data
    if (opts?.includeStocks) {
      f.$populate.stock = {
        service: 'inventory-stocks',
        localKey: 'variant',
        foreignKey: 'variant',
        warehouse: activeOrganization.value?.id,
      };
    }
    
    // Optionally populate coverage data
    if (opts?.includeCoverages) {
      f.$populate.coverages = {
        service: 'insurance-coverages',
        localKey: 'variant',
        foreignKey: 'ref',
        foreignQuery: {
          refType: 'inventory-stock-configurations',
        },
      };
    }
    
    return f;
  });

  return useServiceItems(
    'inventory-stock-configurations',
    internalFilter,
    opts?.search,
    opts?.pagination,
    opts,
  );
}