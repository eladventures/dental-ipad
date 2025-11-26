import type { MaybeRef } from 'vue';
import { computed } from 'vue';
import { useServiceItems } from './query';
import { get } from '@vueuse/core';
import { fromRawData } from './utils';

export function fromRawIcd(data: any) {
  return fromRawData([['version', 'type'], ['code'], ['text']], data);
}

export function useIcds(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawIcd(data));
  const filterInternal = computed(() => ({
    type: 'icd10',
    ...get(filter),
  }));
  return useServiceItems('fixtures', filterInternal, undefined, undefined, opts);
}
