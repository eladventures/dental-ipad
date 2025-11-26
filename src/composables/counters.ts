import { computed } from 'vue';
import { useServiceItems } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useSdk } from '@lfh/sdk/core';
import { get } from '@vueuse/core';

 
export function useCounters(filters?: any, pagination?: any, search?: any, opts?: any) {
  opts = Object.assign(
    {
      select: (v: any) => v,
      parse: (v: any) => v,
      // Custom counter update handler using the proven "remove and recreate" pattern
      handleUpdate: async (item: any, data: any) => {
        const sdk = useSdk();
        const activeOrganization = useActiveOrganization();
        
        try {
          // Remove existing counter if it has an ID (following legacy pattern)
          if (item?.id) {
            await (sdk as any).delete('counters', item.id);
          }
          
          // Prepare counter data following legacy pattern from web/cms/counter-editor.vue
          const counterData = {
            ...data,
            // Calculate value field as per legacy implementation (line 123 in counter-editor.vue)
            value: data.valueStart - data.valueStep,
            type: item?.type || 'ris',
            name: item?.name || 'ris',
            organization: activeOrganization.value?.id,
          };
          
          // Filter out null and empty values as per legacy implementation
          const filteredData = Object.fromEntries(
            Object.entries(counterData).filter(([, v]) => v != null && v !== '')
          );
          
          // Create new counter
          const result = await (sdk as any).create('counters', filteredData);
          
          return result;
        } catch (error) {
          console.error('Counter update failed:', error);
          throw error;
        }
      }
    },
    opts,
  );
  const { select: selectFn, parse: parseFn } = opts;
  opts.select = (data: any) =>
    selectFn({
      id: data?.id,
      type: data?.type,
      resetInterval: data?.resetInterval,
      valueStart: data?.valueStart,
      valueStep: data?.valueStep,
      value: data?.value,
      name: data?.name,
    });
  opts.parse = (data: any) => {
    data = parseFn(data);
    return data;
  };
  const activeOrganization = useActiveOrganization();
  const filtersInternal = computed(() => ({
    organization: activeOrganization.value?.id,
    ...get(filters),
  }));
  return useServiceItems('counters', filtersInternal, pagination, search, opts);
}
