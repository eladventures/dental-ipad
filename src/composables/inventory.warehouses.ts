import { useActiveFacilityBranches } from '#/composables/facility';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { get } from '@vueuse/core';
import { computed } from 'vue';

export function useWarehouseQuery (opts?: { includeAll?: boolean }) {

  const activeOrganization = useActiveOrganization();
  const facilityBranches = useActiveFacilityBranches(undefined, { includeMain: opts?.includeAll });

  const warehouse = computed(() => {
    const branches = facilityBranches.data?.value?.data || [];
    const isParent = get(activeOrganization)?.isParent; 
    return isParent ? {
      $in: branches.map((i: any) => i.id)
    } : get(activeOrganization)?.id;
  });

  return {
    warehouse
  };
}