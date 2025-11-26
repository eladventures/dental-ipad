import { format } from 'date-fns';
import { until, get } from '@vueuse/core';
import { get as getValue, set } from 'lodash-es';
import { toRaw } from 'vue';

export function fromRawData(mapper: Array<Array<string | undefined | Function>>, data: any) {
  return mapper.reduce((acc, [dest, src, formatter]) => {
    if (!dest) return acc;
    src ||= dest;
    const valueRaw = getValue(data, src);
    if (valueRaw == null) return acc;
    const value = typeof formatter === 'function' ? formatter(valueRaw, data) : valueRaw;
    set(acc, dest, value);
    return acc;
  }, {});
}

export function toDate(date?: Date | number | string): string {
  if (!date) return '';
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return '';
  return format(dateObj, 'yyyy-MM-dd');
}

export function toDateIso8601(date?: Date | number | string): string {
  if (!date) return '';
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return '';
  return dateObj.toISOString();
}

export function toDateTimestamp(date?: Date | number | string): number {
  if (!date) return 0;
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return 0;
  return dateObj.getTime();
}

export function toInt(v: string | number): number {
  if (typeof v === 'number') return v;
  return parseInt(v);
}

export function toFieldConfigOptions(dataset: any, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { data, status, handleRefetch, search } = dataset;
  
  // Track the latest request to prevent race conditions
  let latestRequestId = 0;
  let abortController: AbortController | null = null;
  
  return async (searchstring: string) => {
    // Cancel any previous pending request
    if (abortController) {
      abortController.abort();
    }
    
    // Create new abort controller for this request
    abortController = new AbortController();
    const currentRequestId = ++latestRequestId;
    
    search.value = searchstring ?? '';
    
    try {
      if (handleRefetch) {
        await handleRefetch();
      } else {
        // Wait for success with abort capability
        const result = await Promise.race([
          until(status).toMatch(v => v === 'success'),
          new Promise((_, reject) => {
            abortController?.signal.addEventListener('abort', () => {
              reject(new Error('Request aborted'));
            });
          })
        ]);
      }
      
      // Only return results if this is still the latest request
      if (currentRequestId === latestRequestId) {
        const dataRaw = toRaw(get(data));
        return (dataRaw?.data || []).map(opts.select);
      }
      
      // Return empty array if this request was superseded
      return [];
    } catch (error) {
      // If request was aborted, return empty array
      if (error?.message === 'Request aborted') {
        return [];
      }
      throw error;
    }
  };
}
