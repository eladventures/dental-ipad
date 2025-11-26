import type { MaybeRef } from 'vue';
import { useServiceItems } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { fromRawData, toDateIso8601 } from '#/composables/utils';
import { useSdk } from '@lfh/sdk/core';

export function fromRawTracker(data: any) {
  const obj: any = fromRawData(
    [
      ['id'],
      ['createdAt'],
      ['externalId'],
      ['warehouse'],
      ['sku'],
      ['stockRoom'],
      ['quantity'],
      ['parent'],
      ['expiresAt', undefined, toDateIso8601],
      ['status'],
    ],
    data,
  );
  return obj;
}

export function toRawTracker(data: any) {
  const obj: any = fromRawData(
    [
      ['warehouse', 'warehouse.id'],
      ['sku'],
      ['stockRoom'],
      ['quantity'],
      ['externalId'],
      ['expiresAt'],
      ['parent'],
    ],
    data,
  );
  return obj;
}

export function useInventoryTrackers(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(fromRawTracker(data));
  const activeOrganization = useActiveOrganization();
  opts.onCreated = (item, ctx) => {
    ctx.invalidateCache(['inventory-trackers']);
    ctx.invalidateCache(['inventory-stocks']);
  };
  opts.parseCreate = data => {
    data = toRawTracker(parseCreateFn(data));
    if (!data.warehouse) {
      data.warehouse = activeOrganization.value?.id;
    }
    return data;
  };
  opts.onUpdated = (item, ctx) => ctx.invalidateCache(['inventory-trackers']);
  opts.parseUpdate = (data, item) => {
    data = toRawTracker(parseUpdateFn(data, item));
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
    'inventory-trackers',
    internalFilter,
    opts?.search,
    opts?.pagination,
    opts,
  );
  const sdk = useSdk();
  ds.handleCreate = async (trackerData: any) => {
    const data = toRawTracker({
      ...trackerData,
      warehouse: activeOrganization.value,
    });
    await sdk.create('inventory-trackers', data);
    await ds.invalidateCache(['inventory-trackers']);
  };
  return ds;
}
