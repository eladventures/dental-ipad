import type { MaybeRef } from 'vue';
import { useServiceItems } from './query';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { toDateIso8601, fromRawData } from './utils';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { startOfDay, endOfDay } from 'date-fns';

export function fromRawSoa(data: any) {
  const obj = fromRawData(
    [
      ['id'],
      ['createdAt', undefined, toDateIso8601],
      ['externalSoaNo', 'externalSOAId'],
      ['dateReceived', 'receivedAt', toDateIso8601],
      ['periodCovered.start', 'startAt', toDateIso8601],
      ['periodCovered.end', 'endAt', toDateIso8601],
      ['paymentTerms'],
    ],
    data,
  );
  return obj;
}

export function toRawSoa(data: any) {
  const obj: any = fromRawData(
    [
      ['externalSOAId', 'externalSoaNo'],
      ['receivedAt', 'dateReceived'],
      ['startAt', 'periodCovered.start', (val: any) => startOfDay(val).getTime()],
      ['endAt', 'periodCovered.end', (val: any) => endOfDay(val).getTime()],
      ['paymentTerms'],
    ],
    data,
  );
  obj.type = 'insurance-contract';
  obj.customer = data.hmoId?.id || data.companyId?.id;
  return obj;
}

export function useSoas(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: (v: any) => v,
      parseCreate: toRawSoa,
    },
    opts,
  );
  opts.parseUpdate ||= opts.parseCreate;
  const activeOrganization = useActiveOrganization();
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = (data: any) => selectFn(fromRawSoa(data));
  opts.parseCreate = (data: any) => {
    const obj = parseCreateFn(data);
    obj.facility = activeOrganization.value?.id;
    return obj;
  };
  opts.onCreated = (item: any, ctx: any) => ctx.invalidateCache(['billing-soas']);
  const internalFilter = computed(() => ({
    ...get(filter),
    $sort: { createdAt: -1 },
  }));
  return useServiceItems('billing-soas', internalFilter, opts?.pagination, opts?.search, opts);
}
