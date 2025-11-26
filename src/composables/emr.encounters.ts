import type { MaybeRef } from 'vue';
import { useServiceItem, useServiceItems, useInvalidateCache } from '#/composables/query';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { toDateIso8601, fromRawData } from '#/composables/utils';
import { fromRawPerson } from '#/composables/person';
import { fromRawRecord, toRawRecord } from '#/composables/emr.records';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { fromRawQueueItem } from '#/composables/queueing';

export function fromRawEncounter(data: any) {
  const obj: any = fromRawData(
    [
      ['id'],
      ['type'],
      ['status'],
      ['createdAt', undefined, toDateIso8601],
      ['patient', undefined, v => fromRawPerson(typeof v === 'string' ? { id: v } : v)],
      ['createdBy', undefined, v => fromRawPerson(typeof v === 'string' ? { id: v } : v)],
      // ['facility', undefined, fromRawFacility],
      ['recordsCount'],
      ['finishedAt', undefined, toDateIso8601],
      ['preceding'],
      ['precedingParent'],
      ['tags'],
    ],
    data,
  );
  obj.records = data?.$populated?.records?.map((r: any) => fromRawRecord(r)) || [];
  return obj;
}

export function fromRawEncounterWithTimings(data: any) {
  if (!data) return data;
  const obj = fromRawEncounter(data);
  const queueings = data.queueing || [];

  const getProductiveTime = item => {
    const finishedAt = new Date(item.finishedAt || 0).getTime();
    const startedAt = new Date(item.startedAt || 0).getTime();
    const requeueDeferredAt = new Date(item.requeueDeferredAt || 0).getTime();
    const deferredAt = new Date(item.deferredAt || 0).getTime();
    const total = finishedAt - startedAt;
    const deferred = requeueDeferredAt - deferredAt;
    return total - deferred;
  };
  // generate queuein events timings
  obj.timeStudyEntries = queueings.map(fromRawQueueItem).flatMap((item, ind) => {
    // wait entry
    const wait: any = {
      variant: 'wait',
      label: item.queue.name,
    };
    wait.timings = {
      startedAt: !ind ? item.createdAt : queueings[ind - 1].finishedAt,
      finishedAt: item.startedAt,
    };
    wait.timings.totalTimeMillis = getProductiveTime({
      ...item,
      startedAt: wait.timings.startedAt,
    });

    // actual entry
    const actual: any = {
      variant: 'actual',
      label: item.queue.name,
      normalTimeMillis: item.queue.normalTime || 0,
    };
    actual.services =
      item.servicesToPerform
        ?.filter(s => s.service?.id)
        ?.map(s => ({
          id: s.service.id,
          name: s.service.name,
          normalTimeMillis: s.service.normalTime || 0,
        })) || [];
    actual.timings = {
      startedAt: item.startedAt,
      finishedAt: item.finishedAt,
      totalTimeMillis: getProductiveTime(item),
    };

    // return wait and actual qitem
    return [wait, actual];
  });

  // encounter total timings
  const productiveTimeMillis = queueings.reduce((s, i) => s + getProductiveTime(i), 0);
  const idleTimeMillis = queueings.reduce((s, i, ind) => {
    const createdAt = new Date(i.createdAt || 0).getTime();
    const startedAt = new Date(i.startedAt).getTime();
    const delay = !ind
      ? // first item in the list
        startedAt - createdAt
      : // the rest bases the delay from the previous item
        startedAt - new Date(queueings[ind - 1].finishedAt || 0).getTime();
    return s + delay;
  }, 0);
  const totalTimeMillis = productiveTimeMillis + idleTimeMillis;
  const wrapUpTimeMillis = !queueings[0]?.createdAt
    ? 0
    : new Date(obj.finishedAt || 0).getTime() - new Date(queueings[0]?.createdAt).getTime();
  obj.timings = {
    startedAt: obj.createdAt,
    finishedAt: obj.finishedAt,
    productiveTimeMillis,
    idleTimeMillis,
    totalTimeMillis,
    wrapUpTimeMillis,
  };
  return obj;
}

export function toRawEncounter(data: any) {
  return fromRawData(
    [
      ['createdAt'],
      ['preceding', undefined, v => v?.id],
      ['type'],
      ['facility', undefined, v => v?.id],
      ['patient', undefined, v => v?.id],
      ['invoice'],
      ['invoiceData'],
      ['medicalRecords', undefined, v => v?.map(toRawRecord)],
      ['finish'],
      ['force'],
    ],
    data,
  );
}

export function useEncounter(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(fromRawEncounter(data));
  const activeOrganization = useActiveOrganization();
  opts.parseCreate = data => {
    const obj: any = toRawEncounter(parseCreateFn(data));
    obj.facility ||= activeOrganization.value?.id;
    return obj;
  };
  opts.parseUpdate = data => {
    const obj: any = toRawEncounter(parseUpdateFn(data));
    delete obj.type;
    delete obj.facility;
    delete obj.patient;
    return obj;
  };
  const internalFilter = computed(() => ({
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
    $expand: 'patient',
  }));
  const invalidateCache = useInvalidateCache();
  const ds: any = useServiceItem('medical-encounters', internalFilter, opts);
  ds.handleEnd = async (opts?: { force?: boolean }) => {
    if (!ds.data.value?.id) return;
    await ds.handleUpdate({ finish: true, force: opts?.force });
    await invalidateCache(['medical-encounters']);
  };
  return ds;
}

export function useEncounters(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseCreate: parseCreateFn } = opts;
  opts.select = data => selectFn(fromRawEncounter(data));
  const activeOrganization = useActiveOrganization();
  opts.parseCreate = data => {
    const obj: any = toRawEncounter(parseCreateFn(data));
    obj.facility ||= activeOrganization.value?.id;
    return obj;
  };
  const internalFilter = computed(() => {
    const f: any = {
      ...get(filter),
      $sort: { createdAt: -1 },
      $expand: 'patient,createdBy',
    };
    if (opts?.populateRecords) {
      f.$populate ||= {};
      f.$populate.records = {
        service: 'medical-records',
        method: 'find',
        localKey: 'id',
        foreignKey: 'encounter',
        $expand: 'patient,createdBy',
      };
    }
    return f;
  });
  return useServiceItems(
    'medical-encounters',
    internalFilter,
    opts?.pagination,
    opts?.search,
    opts,
  );
}
