import type { MaybeRef } from 'vue';
import { useServiceItems } from './query';
import { computed, ref, watch } from 'vue';
import { get } from '@vueuse/core';
import { fromRawData } from './utils';
import countriesData from '#/data/countries.json';

export function fromRawCountry(data: any) {
  return fromRawData([['id'], ['name']], data);
}

export function useCountries(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawCountry(data));
  const internalFilter = computed(() => ({
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
    type: 'address-country',
  }));

  const result = useServiceItems('fixtures', internalFilter, opts?.search, opts?.pagination, opts);

  // Fallback to local countries.json if server returns no data
  const fallbackData = ref(countriesData);
  watch(
    () => result.data.value,
    (data) => {
      if (data?.data?.length === 0) {
        result.data.value.data = fallbackData.value as any;
      }
    },
    { immediate: true },
  );

  return result;
}

export function fromRawSpecialty(data: any) {
  return fromRawData(
    [
      ['id', 'code'],
      ['name', 'text'],
    ],
    data,
  );
}

export function useSpecialties(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawSpecialty(data));
  const internalFilter = computed(() => ({
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
    type: 'specialty',
  }));
  return useServiceItems('fixtures', internalFilter, opts?.search, opts?.pagination, opts);
}
