import type { MaybeRef } from 'vue';
import { useServiceItems } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { fromRawData } from './utils';
import { useSdk } from '@lfh/sdk/core';

// Read data
export function fromRawProduct(data: any) {
  const obj: any = fromRawData(
    [
      ['id', 'sku'],
      ['name'],
      ['externalId'],
      ['productType'],
      ['description'],
      ['barcode'],
      ['unit'],
      ['image', 'picURL'],
      ['manufacturerName', 'metadata.manufacturer'],
      ['manufacturerCode', 'metadata.manufacturerCode'],
      ['manufacturerProductCode', 'metadata.manufacturerProductCode'],
      ['distributorName', 'metadata.distributor'],
      ['distributorCode', 'metadata.distributorCode'],
      ['distributorProductCode', 'metadata.distributorProductCode'],
      ['isMedicine'],
      ['isMedicineDangerous'],
      ['genericName', 'metadata.medicineGenericName'],
      ['din', 'metadata.medicineDIN'],
      ['strength', 'metadata.medicineStrength'],
      ['initialStockCount', 'initialStock'],
      ['expirationThreshold'],
      ['quantityThreshold'],
      ['reorderLevel'],
      ['sellable'],
      ['onlineSellable'],
      ['unitCost'],
      ['unitPrice'],
      ['taxExempt'],
      ['suppliers'],
      ['coverages'],
      ['stock.quantity'],
      ['currentStock', 'stock.quantity'],
      ['medicine', '$populated.medicine'],
      ['stock.quantity', '$populated.stock.quantity'],
      ['currentStock', '$populated.stock.quantity'],
    ],
    data,
  );
  return obj;
}

// Write data
function parseData(data: any) {
  const obj: any = fromRawData(
    [
      ['warehouse'],
      ['stockRoom'],
      ['name'],
      ['picURL', 'image'],
      ['externalId'],
      ['unit'],
      ['unitCost'],
      ['unitPrice'],
      ['barcode'],
      ['productType'],
      ['description'],
      ['sellable'],
      ['onlineSellable'],
      ['taxExempt'],
      ['initialStock', 'initialStockCount'],
      ['expirationThreshold'],
      ['quantityThreshold'],
      ['reorderLevel'],
      ['isMedicine'],
      ['medicine', 'medicine.id'],
      ['isMedicineDangerous'],
      ['metadata.medicineGenericName', 'genericName'],
      ['metadata.medicineDIN', 'din'],
      ['metadata.medicineStrength', 'strength'],
      ['metadata.manufacturer', 'manufacturerName'],
      ['metadata.manufacturerCode', 'manufacturerCode'],
      ['metadata.manufacturerProductCode', 'manufacturerProductCode'],
      ['metadata.distributor', 'distributorName'],
      ['metadata.distributorCode', 'distributorCode'],
      ['metadata.distributorProductCode', 'distributorProductCode'],
    ],
    data,
  );
  obj.suppliers = data?.suppliers?.map(s =>
    fromRawData([['id'], ['ref', 'id'], ['name'], ['code']], s),
  );
  return obj;
}

function parseCreate(data: any) {
  if (!data) return data;
  data = parseData(data);
  console.warn('data', data);
  return data;
}

function parseUpdate(data: any, item: any) {
  if (!data) return data;
  data = parseData(data);
  delete data.warehouse;
  delete data.productType;
  delete data.initialStock;
  return data;
}

export function useProducts(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const sdk = useSdk();
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(fromRawProduct(data));
  const activeOrganization = useActiveOrganization();
  opts.onCreated = (item, ctx) => ctx.invalidateCache(['inventory-variants']);
  opts.handleCreate = async data => {
    data.warehouse = activeOrganization.value?.parent || activeOrganization.value?.id;
    // The API will return existing variant with the same name, or create a new one.
    const created = await sdk.create('inventory-variants', data);
    const sku = created.sku;
    const stockRoom = data.stockRoom;
    const stock = await sdk.get('inventory-stocks', {
      variant: sku,
      stockRoom,
    });
    // If the stock doesn't exist, create it, which will also create the stock-configuration.
    if (!stock) {
      await sdk.create('inventory-stocks', {
        variant: sku,
        stockRoom,
        initialStock: data.initialStock,
        warehouse: data.warehouse,
      });
    }
    return created;
  };
  opts.parseCreate = data => {
    data = parseCreateFn(data);
    data = parseCreate(data);
    data.warehouse = activeOrganization.value?.id;
    return data;
  };
  opts.onUpdated = (item, ctx) => ctx.invalidateCache(['inventory-variants']);
  opts.parseUpdate = (data, item) => {
    data = parseUpdateFn(data, item);
    data = parseUpdate(data, item);
    return data;
  };
  const internalFilter = computed(() => {
    const f: any = {
      ...get(filter),
      warehouse: activeOrganization.value?.parent || activeOrganization.value?.id,
    };
    if (opts?.includeStocks) {
      f.$populate ||= {};
      f.$populate.stock = {
        service: 'inventory-stocks',
        localKey: 'sku',
        foreignKey: 'variant',
        warehouse: activeOrganization.value?.parent || activeOrganization.value?.id,
      };
    }
    if (opts?.includeCoverages) {
      f.$populate ||= {};
      f.$populate.coverages = {
        service: 'insurance-coverages',
        localKey: 'sku',
        foreignKey: 'ref',
        foreignQuery: {
          refType: 'inventory-stock-configurations',
        },
      };
    }
    return f;
  });
  return useServiceItems(
    'inventory-variants',
    internalFilter,
    opts?.search,
    opts?.pagination,
    opts,
  );
}
