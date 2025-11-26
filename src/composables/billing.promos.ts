import type { MaybeRef } from 'vue';
import { useServiceItems, useServiceItem } from './query';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { toDateIso8601, fromRawData } from './utils';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { fromRawPerson } from './person';

export function fromRawPromo(data: any) {
  const obj = fromRawData(
    [
      ['id'],
      ['createdAt', undefined, toDateIso8601],
      ['createdBy', undefined, fromRawPerson],
      ['type'],
      ['name'],
    ],
    data,
  );
  return obj;
}

export function toRawPromo(data: any) {
  const obj = fromRawData([['type'], ['name']], data);
  return obj;
}

export function usePromo(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawPromo(data));
  const filterInternal = computed(() => ({
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
  }));
  return useServiceItem('billing-promos', filterInternal, opts);
}

export function usePromos(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: toRawPromo,
    },
    opts,
  );
  opts.parseUpdate ||= opts.parseCreate;
  const activeOrganization = useActiveOrganization();
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(fromRawPromo(data));
  opts.parseCreate = data => {
    const obj = parseCreateFn(data);
    obj.facility = activeOrganization.value?.id;
    return obj;
  };
  opts.onCreated = (item, ctx) => ctx.invalidateCache(['billing-Promos']);
  const internalFilter = computed(() => ({
    ...get(filter),
    $sort: { createdAt: -1 },
  }));
  return useServiceItems('billing-promos', internalFilter, opts?.pagination, opts?.search, opts);
}
