import type { MaybeRef } from 'vue';
import { useServiceItems } from './query';
import { toDateIso8601, fromRawData } from './utils';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed, ref } from 'vue';
import { get } from '@vueuse/core';

export function fromRawOrganization(data: any) {
  console.info('fromRawOrganization', data);
  return fromRawData(
    [
      ['id'],
      ['logo', 'picURL'],
      ['type'],
      ['subtype'],
      ['name'],
      ['description'],
      ['createdAt', undefined, toDateIso8601],
      ['email'],
      ['phone'],
      ['address.street1'],
      ['address.street2'],
      ['address.village'],
      ['address.city'],
      ['address.province'],
      ['address.state'],
      ['address.postalCode', 'address.zipCode'],
      ['address.country'],
      // ['schedules', 'mf_schedules', v => v?.map((s: any) => fromRawData([['day'], ['opening'], ['closing']], s))],
      ['schedules', 'mf_schedule'],
    ],
    data,
  );
}

export function useInsurances(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data =>
    selectFn({
      id: data?.id,
      name: data?.name,
    });
  opts.searchMapper = (search, query) => {
    if (search) {
      query.name = {
        $regex: `^${search}`,
        $options: 'i',
      };
    }
    return query;
  };
  return useServiceItems(
    'organizations',
    {
      type: 'insurance',
    },
    undefined,
    undefined,
    opts,
  );
}

export function useHmos(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => {
    return selectFn({
      id: data?.id,
      name: data?.name,
    });
  }
  opts.searchMapper = (search, query) => {
    if (search) {
      query.name = {
        $regex: `^${search}`,
        $options: 'i',
      };
    }
    return query;
  };
  return useServiceItems(
    'organizations',
    {
      type: 'insurance',
      subtype: 'hmo',
    },
    undefined,
    undefined,
    opts,
  );
}

export function useGovernments(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data =>
    selectFn({
      id: data?.id,
      name: data?.name,
    });
  opts.searchMapper = (search, query) => {
    if (search) {
      query.name = {
        $regex: `^${search}`,
        $options: 'i',
      };
    }
    return query;
  };
  return useServiceItems(
    'organizations',
    {
      type: 'insurance',
      subtype: 'government',
    },
    undefined,
    undefined,
    opts,
  );
}

export function usePartnerCompanies(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data =>
    selectFn({
      id: data?.id,
      name: data?.insurerName,
    });
  opts.searchMapper = (search, query) => {
    if (search) {
      query.insurerName = {
        $regex: `^${search}`,
        $options: 'i',
      };
    }
    return query;
  };
  const activeOrganization = useActiveOrganization();
  const filterInternal = computed(() => ({
    insured: activeOrganization.value?.id,
    type: 'corporate-partner-facility',
  }));
  return useServiceItems('insurance-contracts', filterInternal, undefined, undefined, opts);
}

export function usePartnerGovernments(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data =>
    selectFn({
      id: data?.id,
      name: data?.insurerName,
    });
  opts.searchMapper = (search, query) => {
    if (search) {
      query.insurerName = {
        $regex: `^${search}`,
        $options: 'i',
      };
    }
    return query;
  };
  const activeOrganization = useActiveOrganization();
  const filterInternal = computed(() => ({
    insured: activeOrganization.value?.id,
    type: 'insurance-facility',
    insurerSubtype: 'government',
  }));
  return useServiceItems('insurance-contracts', filterInternal, undefined, undefined, opts);
}

export function usePartnerHmos(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data =>
    selectFn({
      id: data?.id,
      name: data?.insurerName,
    });
  opts.searchMapper = (search, query) => {
    if (search) {
      query.insurerName = {
        $regex: `^${search}`,
        $options: 'i',
      };
    }
    return query;
  };
  const activeOrganization = useActiveOrganization();
  const filterInternal = computed(() => ({
    insured: activeOrganization.value?.id,
    type: 'insurance-facility',
    insurerSubtype: 'hmo',
  }));
  return useServiceItems('insurance-contracts', filterInternal, undefined, undefined, opts);
}

export function useMemberOrganizations(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => fromRawOrganization(data);
  opts.searchMapper = (search, query) => {
    if (search) {
      query.name = {
        $regex: `^${search}`,
        $options: 'i',
      };
    }
    return query;
  };
  const filterInternal = computed(() => ({
    ...get(filter),
    $member: true,
  }));
  return useServiceItems('organizations', filterInternal, undefined, undefined, opts);
}

export function useActiveOrganizationChildren(opts?: { includeAll?: boolean }) {
  const activeOrganization = useActiveOrganization();
  const filter = computed(() => ({
    parent: activeOrganization.value?.id,
  }));
  const result = useServiceItems('organizations', filter);

  const items = ref<any[]>([]);

  if (opts?.includeAll) {
    items.value = [activeOrganization.value as any, ...(result.data?.value?.data || [])];
  } else {
    items.value = result.data?.value?.data || [];
  }

  return {
    items,
    loading: result.loading,
    refetch: result.handleRefetch,
  };
}
