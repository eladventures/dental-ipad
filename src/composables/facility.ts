import { computed, ref, watch } from 'vue';
import { useServiceItem, useServiceItems } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useSdk } from '@lfh/sdk/core';
import { get } from '@vueuse/core';
import { pickBy } from 'lodash-es';
import { format as formatDate } from 'date-fns';

// re-export submodules
export * from './facility.members';

const daysOfTheWeekMap = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

const fromRawFacility = data => {
  const obj = {
    id: data?.id,
    logo: data?.picURL,
    name: data?.name,
    description: data?.description,
    email: data?.email,
    phone: data?.phone,
    website: data?.website,
    websiteId: data?.websiteId,
    address: {
      street1: data?.address?.street1,
      street2: data?.address?.street2,
      village: data?.address?.village,
      city: data?.address?.city,
      province: data?.address?.province,
      state: data?.address?.state,
      postalCode: data?.address?.zipCode,
      country: data?.address?.country,
    },
  };
  if (data?.mf_schedule?.length) {
    obj.clinicSchedules = data.mf_schedule.map(d => ({
      day: daysOfTheWeekMap[d.day] || 'Monday',
      openingTime: d.opening && formatDate(new Date(d.opening), 'HH:mm'),
      closingTime: d.closing && formatDate(new Date(d.closing), 'HH:mm'),
    }));
  }
  return obj;
};

const toRawFacility = data => {
  console.log('toRawFacility.bef', data);
  const payload = {
    picURL: data?.logo,
    name: data?.name,
    description: data?.description,
    email: data?.email,
    phone: data?.phone,
    website: data?.website,
    websiteId: data?.websiteId,
    address: pickBy({
      street1: data?.address?.street1,
      street2: data?.address?.street2,
      village: data?.address?.village,
      city: data?.address?.city,
      province: data?.address?.province,
      state: data?.address?.state,
      zipCode: data?.address?.postalCode,
      country: data?.address?.country,
    }),
  };
  if (data.clinicSchedules) {
    payload.mf_schedule = data.clinicSchedules.map(d => ({
      day: d.day?.toLowerCase()?.substring(0, 3) || 'mon',
      opening: new Date(
        0,
        0,
        0,
        0,
        parseInt(d?.openingTime?.split(':')[0] || '0'),
        parseInt(d?.openingTime?.split(':')[1] || '0'),
      ),
      closing: new Date(
        0,
        0,
        0,
        0,
        parseInt(d?.closingTime?.split(':')[0] || '0'),
        parseInt(d?.closingTime?.split(':')[1] || '0'),
      ),
    }));
  }
  console.log('toRawFacility.aft', payload);
  if (!Object.keys(payload.address).length) delete payload.address;
  return payload;
};

 
export function useActiveFacility(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: v => v,
    },
    opts,
  );
  opts.parseUpdate ||= opts.parseCreate;
  const { select: selectFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data => selectFn(fromRawFacility(data));
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    data = toRawFacility(data);
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', activeOrgId, opts);
}

 
export function useActiveFacilityBranches(filters?: any, opts?: any) {
  opts = Object.assign(
    {
      select: (v: any) => v,
      parseUpdate: (v: any) => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = (data: any) => selectFn(fromRawFacility(data));
  opts.parseUpdate = (data: any) => toRawFacility(data);
  const activeOrganization = useActiveOrganization();
  const filtersInternal = computed(() => {
    const f: any = {
      ...get(filters),
    };
    if (opts?.includeMain) {
      f.$or = [{ id: activeOrganization.value?.id }, { parent: activeOrganization.value?.id }];
    } else {
      f.parent = activeOrganization.value?.id;
    }
    return f;
  });
  return useServiceItems('organizations', filtersInternal, opts?.search, opts?.pagination, opts);
}

/**
 * Returns all branches in the organization family:
 * - If isParent = true: returns self + all children (from childrenIds)
 * - If isParent = false with parent: returns parent + all siblings (from parent's _ch field)
 * - If isParent = false without parent: returns just self (standalone clinic)
 */
export function useActiveFacilityAllBranches(filters?: any, opts?: any) {
  opts = Object.assign(
    {
      select: (v: any) => v,
      parseUpdate: (v: any) => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = (data: any) => selectFn(fromRawFacility(data));
  opts.parseUpdate = (data: any) => toRawFacility(data);

  const sdk = useSdk();
  const activeOrganization = useActiveOrganization();
  const parentChildrenIds = ref<string[]>([]);

  // Watch for parent changes and fetch parent's _ch field
  watch(
    () => ({
      parentId: activeOrganization.value?.parent,
      isParent: activeOrganization.value?.isParent,
    }),
    async ({ parentId, isParent }) => {
      if (!isParent && parentId) {
        // Fetch parent org to get _ch field
        try {
          const parentOrg = await sdk.get('organizations', {
            id: parentId,
            $select: ['id', '_ch'],
            $limit: 1,
          });
          parentChildrenIds.value = parentOrg?._ch || [];
        } catch (error) {
          console.error('Failed to fetch parent organization:', error);
          parentChildrenIds.value = [];
        }
      } else {
        parentChildrenIds.value = [];
      }
    },
    { immediate: true },
  );

  const filtersInternal = computed(() => {
    const f: any = {
      ...get(filters),
    };

    const isParent = activeOrganization.value?.isParent;
    const childrenIds = activeOrganization.value?.childrenIds || [];
    const parentId = activeOrganization.value?.parent;

    if (isParent) {
      // Case 1: Active org is a parent - return self + all children
      const ids = [activeOrganization.value?.id, ...childrenIds].filter(Boolean);
      if (ids.length > 0) {
        f.id = { $in: ids };
      } else {
        f.id = activeOrganization.value?.id;
      }
    } else if (parentId) {
      // Case 2: Active org is a child - return parent + all siblings from parent's _ch
      const ids = [parentId, ...parentChildrenIds.value].filter(Boolean);
      if (ids.length > 0) {
        f.id = { $in: ids };
      } else {
        f.id = activeOrganization.value?.id;
      }
    } else {
      // Case 3: Standalone clinic - just return self
      f.id = activeOrganization.value?.id;
    }

    return f;
  });
  return useServiceItems('organizations', filtersInternal, opts?.search, opts?.pagination, opts);
}

 
export function useActiveFacilityLocalization(opts?: any) {
  opts = Object.assign(
    {
      select: (v: any) => v,
      parseUpdate: (v: any) => v,
    },
    opts,
  );
  const { select: selectFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = (data: any) => selectFn(data?.configFacility?.languages || {});
  opts.parseUpdate = (data: any) => {
    data = parseUpdateFn(data);
    data = {
      configFacility: {
        languages: Object.fromEntries(
          Object.entries(data)
            .filter(([, term]) => !!term)
            .map(([key, term]) => [key, term]),
        ),
      },
    };
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', activeOrgId, opts);
}
