import type { MaybeRef } from 'vue';
import { useServiceItems } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { fromRawData } from './utils';

export function fromRawSupplier(data: any) {
  return fromRawData([['id'], ['name']], data);
}

function parseData(data: any) {
  if (!data) return data;
  return data;
}

function parseCreate(data: any) {
  if (!data) return data;
  data = parseData(data);
  return data;
}

function parseUpdate(data: any) {
  if (!data) return data;
  data = parseData(data, item);
  return data;
}

export function useSuppliers(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(fromRawSupplier(data));
  opts.searchMapper = (search, query) =>
    !search
      ? query
      : {
          ...query,
          name: {
            $regex: `^${search}`,
            $options: 'i',
          },
        };
  const activeOrganization = useActiveOrganization();
  opts.parseCreate = data => {
    data = parseCreateFn(data);
    return parseCreate({
      ...data,
      warehouse: activeOrganization.value?.id,
    });
  };
  opts.parseUpdate = (data, item) => {
    data = parseUpdateFn(data, item);
    return parseUpdate(data, item);
  };
  const internalFilter = computed(() => ({
    ...get(filter),
    warehouse: activeOrganization.value?.id,
  }));
  return useServiceItems(
    'inventory-suppliers',
    internalFilter,
    opts?.search,
    opts?.pagination,
    opts,
  );
}
