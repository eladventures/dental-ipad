import type { MaybeRef } from 'vue';
import { computed } from 'vue';
import { useServiceItem } from './query';
import { get } from '@vueuse/core';
import { useActiveOrganization } from '@lfh/sdk/organizations';

export function fromRawClock(data?: any) {
  return data;
}

export function useMemberAttendance(membership: MaybeRef<string>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
    },
    opts,
  );
  opts.parseUpdate ||= opts.parseCreate;
  const { select: selectFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(fromRawClock(data));

  const activeOrganization = useActiveOrganization();
  const filters = computed(() => ({
    type: 'attendance',
    endAt: { $exists: false },
    membership: get(membership),
    $limit: 1,
  }));
  opts.enabled = q => q?.membership;
  const res: any = useServiceItem('clocks', filters, opts);

  res.toggleAttendance = async () => {
    console.log('toggleAttendance', res.data.value);
    // handle clocked-in
    if (get(res.data)) {
      console.log('logging out');
      // logout
      await res.handleUpdate({ end: true });
      return;
    }

    // handle clocked-out
    console.log('logging in');
    await res.handleCreate({
      type: 'attendance',
      organization: get(activeOrganization)?.id,
    });
  };

  return res;
}
