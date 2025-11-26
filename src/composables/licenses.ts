import type { MaybeRef } from 'vue';
import { useServiceItems, useServiceItem } from './query';
import { toDateIso8601, fromRawData } from './utils';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { fromRawOrganization } from '#/composables/organizations';

export function fromRawProduct(data: any) {
  return fromRawData(
    [
      // dest, src = dest, formatter = v => v
      ['id'],
      ['name'],
      ['description'],
      ['createdAt', undefined, toDateIso8601],
      ['entitlements'],
      ['billingPrice.id'],
      ['billingPrice.name'],
      ['billingPrice.description'],
      ['billingPrice.version'],
      ['billingPrice.product'],
      ['billingPrice.amount', 'billingPrice.unitAmount'],
      ['billingPrice.currency'],
      ['billingPrice.type'],
      ['billingPrice.recurring'],
    ],
    data,
  );
}

export function useProducts(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  opts.select = data => fromRawProduct(data);
  const filterInternal = computed(() => ({
    ...get(filter),
    $expand: 'billingPrice',
  }));
  return useServiceItems('licenses/products', filterInternal, opts?.search, opts?.pagination, opts);
}

export function fromRawLicense(data: any) {
  return fromRawData(
    [
      // dest, src = dest, formatter = v => v
      ['id'],
      ['name'],
      ['description'],
      ['createdAt', undefined, toDateIso8601],
      ['organization', undefined, fromRawOrganization],
      ['entitlements'],
      ['status'],
    ],
    data,
  );
}

export function toRawLicense(data: any) {
  return fromRawData(
    [
      ['organization', 'organization.id'],
      ['product', 'product.id'],
    ],
    data,
  );
}

export function useLicense(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawLicense(data));
  const filterInternal = computed(() => ({
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
    $expand: 'createdBy,organization,product,billingInvoice',
  }));
  return useServiceItem('licenses/licenses', filterInternal, opts);
}

export function useLicenses(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: toRawLicense,
    },
    opts,
  );
  opts.select = data => fromRawLicense(data);
  const filterInternal = computed(() => ({
    ...get(filter),
    $expand: 'createdBy,organization,product,billingInvoice',
  }));
  return useServiceItems('licenses/licenses', filterInternal, opts?.search, opts?.pagination, opts);
}
