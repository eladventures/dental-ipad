import type { MaybeRef } from 'vue';
import { useServiceItems } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { fromRawPerson } from './person';
import { fromRawQueue } from './queueing';
// import { toDateIso8601, fromRawData } from './utils';
// import { omit } from 'lodash-es';

export function fromRawMember(data: any) {
  const obj: any = fromRawPerson({ ...data, id: data.uid });
  obj.memberId = data.id;
  if (data?.$populated?.queue) obj.queue = fromRawQueue(data.$populated.queue);
  return obj;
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

export function useMembers(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(fromRawMember(data));
  const activeOrganization = useActiveOrganization();
  opts.parseCreate = data => {
    data = parseCreateFn(data);
    return parseCreate({
      facility: activeOrganization.value?.id,
      ...data,
    });
  };
  opts.parseUpdate = (data, item) => {
    data = parseUpdateFn(data, item);
    return parseUpdate(data, item);
  };
  const internalFilter = computed(() => {
    const f: any = {
      ...get(filter),
      organization: activeOrganization.value?.id,
    };
    if (opts?.includeQueues) {
      f.$populate ||= {};
      f.$populate.queue = {
        service: 'queues',
        localKey: 'id',
        foreignKey: 'writers',
        foreignKeyPrefix: 'member::',
      };
    }
    return f;
  });
  const ds = useServiceItems(
    'organization-members',
    internalFilter,
    opts?.search,
    opts?.pagination,
    opts,
  );

  return ds;
}
