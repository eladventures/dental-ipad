import type { MaybeRef } from 'vue';
import { useServiceItems } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { fromRawData, toDateIso8601 } from '#/composables/utils';
import { fromRawOrganization } from '#/composables/organizations';
import { fromRawPerson } from '#/composables/person';
import { fromRawProduct } from '#/composables/inventory.products';
import { useSdk } from '@lfh/sdk/core';

export function fromRawTransaction(data: any) {
  const obj: any = fromRawData(
    [
      ['id'],
      ['createdAt'],
      ['status'],
      ['type'],
      ['warehouse', undefined, fromRawOrganization],
      ['stockRoom'],
      ['sourceStockRoom'],
      [
        'supplier',
        undefined,
        (supplier: any, rawData: any) => {
          // Check if $populated.supplier exists in the raw data (has full object with name, etc.)
          if (rawData?.$populated?.supplier) {
            return fromRawOrganization(rawData.$populated.supplier);
          }

          // Handle null/undefined
          if (!supplier) {
            return undefined;
          }

          // Handle string ID (unpopulated reference)
          if (typeof supplier === 'string') {
            return { id: supplier };
          }

          // Handle populated object
          if (supplier.id) {
            return fromRawOrganization(supplier);
          }

          // Handle invalid/empty object
          return undefined;
        },
      ],
      ['stockDue', 'expiresAt', toDateIso8601],
      ['customerType'],
      ['customer', undefined, fromRawPerson],
      ['reason'],
      [
        'items',
        undefined,
        items =>
          items?.map(i =>
            fromRawData(
              [
                ['product', 'variant', fromRawProduct],
                ['product.id', 'sku'],
                ['product.name', 'variantName'],
                ['quantity'],
                ['received'],
                ['approved'],
                ['transferred'],
                ['taxRate.rate', 'tax'],
                ['taxRate.code', 'taxCode'],
                ['taxRate.name', 'taxCode'],
              ],
              i,
            ),
          ),
      ],
      [
        'approvedItems',
        undefined,
        items =>
          items?.map(i =>
            fromRawData(
              [
                ['sku'],
                ['quantity'],
                ['metadata'],
              ],
              i,
            ),
          ),
      ],
    ],
    data,
  );
  return obj;
}

export function toRawTransaction(data: any) {
  const obj: any = fromRawData(
    [
      ['warehouse', 'warehouse.id'],
      ['stockRoom'],
      ['type'],
      ['reason'],
      ['startAt'],
      ['expiresAt', 'stockDue'],
      ['supplierType'],
      ['supplier', 'supplier.id'],
      ['customerType'],
      ['customer', 'customer.id'],
      ['transaction', 'transaction.id'],
      [
        'items',
        undefined,
        items =>
          items?.map(i =>
            fromRawData(
              [
                ['sku', 'product.id'],
                ['quantity'],
                ['adjustment'],
                ['tax', 'taxRate.rate'],
                ['taxCode', 'taxRate.code'],
                ['metadata'],
              ],
              i,
            ),
          ),
      ],
      ['finalize'],
      ['acknowledge'],
      ['reject'],
      ['approve'],
      [
        'approvedItems',
        undefined,
        items => items?.map(i => fromRawData([['sku', 'product.id'], ['quantity'], ['metadata']], i)),
      ],
    ],
    data,
  );
  return obj;
}

export function useTransactions(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(fromRawTransaction(data));
  const activeOrganization = useActiveOrganization();
  opts.onCreated = (item, ctx) => {
    ctx.invalidateCache(['inventory-transactions']);
    ctx.invalidateCache(['inventory-stock-configurations']);
  };
  opts.parseCreate = data => {
    data = toRawTransaction(parseCreateFn(data));
    data.warehouse = activeOrganization.value?.id;
    return data;
  };
  opts.onUpdated = (item, ctx) => ctx.invalidateCache(['inventory-transactions']);
  opts.parseUpdate = (data, item) => {
    data = toRawTransaction(parseUpdateFn(data, item));
    return data;
  };
  const internalFilter = computed(() => {
    const f: any = {
      ...get(filter),
      warehouse: activeOrganization.value?.id,
    };
    return f;
  });
  const ds: any = useServiceItems(
    'inventory-transactions',
    internalFilter,
    opts?.search,
    opts?.pagination,
    opts,
  );
  const sdk = useSdk();
  ds.handleReceive = async (transaction, items) => {
    if (!transaction?.id) return;
    items = items.map(i => ({ ...i, quantity: i.receive || 0 })).filter(i => i.quantity > 0);
    if (!items?.length) return;
    const data = toRawTransaction({
      warehouse: activeOrganization.value,
      type: 'receiving',
      transaction,
      stockRoom: transaction.stockRoom,
      items,
      finalize: true,
    });
    await sdk.create('inventory-transactions', data);
    await ds.invalidateCache(['inventory-transactions']);

    // Create inventory trackers for items with trackingId or expiresAt
    console.info('🔍 [Trackers] Checking items for tracking:', items);
    for (const item of items) {
      console.info('🔍 [Trackers] Item:', {
        product: item.product,
        sku: item.sku,
        quantity: item.quantity,
        trackingId: item.trackingId,
        expiresAt: item.expiresAt,
      });

      if (item.trackingId || item.expiresAt) {
        const trackerData = {
          warehouse: activeOrganization.value?.id,
          sku: item.product?.id || item.sku,
          stockRoom: transaction.stockRoom,
          quantity: item.quantity,
          externalId: item.trackingId,
          expiresAt: item.expiresAt,
          // Note: status field is omitted - server sets it automatically
        };

        console.info('✅ [Trackers] Creating tracker:', trackerData);
        try {
          await sdk.create('inventory-trackers', trackerData);
          console.info('✅ [Trackers] Successfully created tracker for SKU:', trackerData.sku);
        } catch (error) {
          console.error('❌ [Trackers] Failed to create tracker:', error);
        }
      }
    }
  };
  ds.handleFinalize = async transaction => {
    if (!transaction?.id) return;
    await sdk.patch('inventory-transactions', transaction.id, {
      finalize: true,
    });
    await ds.invalidateCache(['inventory-transactions']);
  };
  ds.handleReject = async transaction => {
    if (!transaction?.id) return;
    await sdk.patch('inventory-transactions', transaction.id, {
      reject: true,
    });
    await ds.invalidateCache(['inventory-transactions']);
  };
  ds.handleAcknowledge = async transaction => {
    if (!transaction?.id) return;
    await sdk.patch('inventory-transactions', transaction.id, {
      acknowledge: true,
    });
    await ds.invalidateCache(['inventory-transactions']);
  };
  ds.handleApprove = async (transaction, items) => {
    if (!transaction?.id) return;
    items = items
      .map(i => ({
        product: { id: i.product },
        quantity: i.approve || 0,
        metadata: i.metadata
      }))
      .filter(i => i.quantity > 0);
    if (!items?.length) return;
    const data = toRawTransaction({
      approvedItems: items,
      approve: true,
    });
    await sdk.patch('inventory-transactions', transaction.id, data);
    await ds.invalidateCache(['inventory-transactions']);
  };
  ds.handleTransfer = async (transaction, items) => {
    if (!transaction?.id) return;
    items = items
      .map(i => ({
        product: { id: i.product },
        quantity: i.transfer || 0,
        metadata: i.metadata
      }))
      .filter(i => i.quantity > 0);
    if (!items?.length) return;
    const data = toRawTransaction({
      warehouse: activeOrganization.value,
      type: 'transfer',
      transaction,
      stockRoom: transaction.stockRoom,
      items,
      finalize: true,
    });
    await sdk.create('inventory-transactions', data);
    await ds.invalidateCache(['inventory-transactions']);
  };
  return ds;
}
