import type { MaybeRef } from 'vue';
import { useServiceItem, useServiceItems } from '#/composables/query';
import { computed } from 'vue';
import { get } from '@vueuse/core';
import { toDateIso8601, fromRawData } from '#/composables/utils';
import { fromRawPerson } from '#/composables/person';
import { fromRawOrganization } from '#/composables/organizations';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useSdk } from '@lfh/sdk/core';
import { fromRawProduct } from '#/composables/inventory.products';
import { fromRawService } from '#/composables/services';

export * from './billing.config';
export * from './billing.soas';
export * from './billing.soa-transactions';
export * from './billing.invoice.workspace';
export * from './billing.promos';
export * from './billing.items';

export function fromRawInvoiceItem(data: any) {
  const obj = fromRawData(
    [
      ['id'],
      ['description', 'name'],
      ['quantity'],
      ['unitPrice', 'price'],
      ['summary.amountTotal', 'total'],
      ['summary.amountTax', 'tax'],
      ['summary.amountDiscount', 'discount'],
      ['summary.amountDue', 'amountDue'],
      ['summary.amountPaid', 'amountPaid'],
      ['summary.amountRemaining', 'amountRemaining'],
      ['tax.id', 'taxCode'],
      ['tax.label', 'taxLabel'],
      ['tax.percentage', 'tax'],
      [
        'discounts',
        undefined,
        v =>
          v?.map(d => ({
            code: d.code,
            name: d.name,
            rate: d.percentage ?? d.amount,
            type: typeof d.percentage === 'number' ? 'percentage' : 'amount',
          })),
      ],
      [
        'ref',
        undefined,
        v => (v?.type === 'inventory-variant' ? fromRawProduct(v) : fromRawService(v)),
      ],
      [
        'commissions',
        undefined,
        v =>
          v?.map(c => {
            const cobj: any = fromRawData(
              [['id'], ['provider', undefined, fromRawPerson], ['type'], ['subtype']],
              c,
            );
            cobj.rateType = typeof c.percentage === 'number' ? 'percentage' : 'amount';
            cobj.rate = typeof c.percentage === 'number' ? c.percentage : c.amount;
            return cobj;
          }),
      ],
      [
        'coverages',
        undefined,
        v =>
          v?.map(c => {
            const cobj: any = fromRawData(
              [
                ['id'],
                ['type'],
                ['partner.id', 'insurer'],
                ['partner.type', 'insurerType'],
                ['partner.name', 'name'],
                ['approvalCode'],
              ],
              c,
            );
            if (cobj.type === 'deduction') {
              cobj.deductionType = typeof c.percentage === 'number' ? 'percentage' : 'amount';
              cobj.deduction = typeof c.percentage === 'number' ? c.percentage : c.amount;
            } else if (cobj.type === 'override') {
              cobj.amount = c.amount;
            }
            return cobj;
          }),
      ],
      ['voidedAt', 'voidedAt', toDateIso8601],
      ['returnedAt', 'returnedAt', toDateIso8601],
      ['voidedBy', 'voidedBy', v => fromRawPerson(v)],
      ['returnedBy', 'returnedBy', v => fromRawPerson(v)],
      ['voidReason'],
      ['returnReason'],
    ],
    data,
  );
  return obj;
}

export function toRawInvoiceItem(data: any) {
  return fromRawData(
    [
      ['type'],
      ['ref'],
      ['name', 'description'],
      ['quantity'],
      ['price', 'unitPrice'],
      ['tax', 'tax.percentage'],
      ['taxCode', 'tax.id'],
      // ['taxLabel', 'tax.label'],
      [
        'discounts',
        undefined,
        v =>
          v?.map(d => ({
            code: d.code,
          })),
      ],
      [
        'coverages',
        undefined,
        v =>
          v?.map(c => {
            const cobj: any = fromRawData([['id'], ['approvalCode'], ['amount']], c);
            if (c.type === 'deduction') {
              const deductionType = c.deductionType || 'percentage';
              cobj.percentage = deductionType === 'percentage' ? c.deduction : undefined;
              cobj.amount = deductionType === 'amount' ? c.deduction : undefined;
            } else if (c.type === 'override') {
              cobj.amount = c.amount;
            }
            return cobj;
          }),
      ],
    ],
    data,
  );
}

export function fromRawPayment(data: any) {
  return fromRawData(
    [
      ['id'],
      ['createdAt', undefined, toDateIso8601],
      ['amount'],
      ['method.type', 'paymentMethodType'],
      ['method.code', 'paymentMethod'],
      ['method.label', 'paymentMethodName'],
      ['notes'],
      ['metadata'],
    ],
    data,
  );
}

export function toRawPayment(data: any) {
  return fromRawData(
    [
      ['type'],
      ['invoice'],
      ['amount'],
      ['target'],
      ['paymentMethod', 'method.code'],
      ['paymentMethodType', 'method.type'],
      ['paymentMethodName', 'method.label'],
      ['notes'],
      ['metadata'],
    ],
    data,
  );
}

export function fromRawInvoice(data: any) {
  return fromRawData(
    [
      ['id'],
      ['transactionNo'],
      ['status'],
      ['createdAt', undefined, toDateIso8601],
      ['createdBy', undefined, v => fromRawPerson(typeof v === 'string' ? { id: v } : v)],
      ['cashier', undefined, v => fromRawPerson(typeof v === 'string' ? { id: v } : v)],
      ['customer', undefined, v => fromRawPerson(typeof v === 'string' ? { id: v } : v)],
      ['organization', undefined, fromRawOrganization],
      ['currency.code', 'currency'],
      ['statusTransitions.finalizedAt', 'finalizedAt', toDateIso8601],
      ['summary.amountTotal', 'amountToPayCalculations.total'],
      ['summary.amountTax', 'amountToPayCalculations.tax'],
      ['summary.amountTaxable', 'amountToPayCalculations.taxableSales'],
      ['summary.amountDiscount', 'amountToPayCalculations.discount'],
      ['summary.amountCoverages', 'amountToPayCalculations.covered'],
      ['summary.amountDue', 'amountToPay'],
      ['summary.amountPaid', 'paymentReceived'],
      ['summary.amountRemaining', 'balance'],
      ['items', undefined, v => v.map(fromRawInvoiceItem)],
      ['payments', undefined, v => v.map(fromRawPayment)],
      ['orNumber', 'or'],
      ['manualORIssued'],
      ['taxComplication'],
      ['notes'],
      ['tags'],
      ['attachments'],
    ],
    data,
  );
}

export function toRawInvoice(data: any) {
  const obj = fromRawData(
    [
      ['createdAt', undefined, toDateIso8601],
      ['subject', 'customer', v => v?.id],
      ['finalizedAt', 'statusTransitions.finalizedAt'],
      ['or', 'orNumber'],
      ['manualORIssued'],
      ['taxComplication'],
      ['notes'],
      ['tags'],
      ['attachments'],
      ['items', undefined, v => v?.map(toRawInvoiceItem)],
      // ops
      ['finalize'],
    ],
    data,
  );
  return obj;
}

export function useInvoice(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: toRawInvoice,
    },
    opts,
  );
  const sdk = useSdk();
  opts.parseUpdate ||= opts.parseCreate;
  const { select: selectFn, parseCreate: parseCreateFn, parseUpdate: parseUpdateFn } = opts;
  const activeOrganization = useActiveOrganization();
  opts.parseCreate = data => {
    data = parseCreateFn(data);
    return {
      facility: activeOrganization.value?.id,
      ...data,
    };
  };
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    delete data.id;
    delete data.facility;
    return data;
  };
  opts.select = data => selectFn(fromRawInvoice(data));
  const internalFilter = computed(() => ({
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
    $expand: 'customer,organization,items.ref.coverages,items.commissions.provider,payments,items.voidedBy,items.returnedBy',
  }));
  const ds: any = useServiceItem('billing-invoices', internalFilter, opts);
  ds.handleItemCreate = async (data?: any) => {
    if (!ds.data.value?.id) return;
    // check if a similar ref exists
    if (data?.ref) {
      const similar = await sdk.get('billing-items', {
        ref: data.ref,
        invoice: ds.data.value?.id,
      });
      if (similar?.id) {
        return ds.handleItemUpdate(similar, {
          quantity: similar.quantity + 1,
        });
      }
    }
    const obj = {
      ...data,
      invoice: ds.data.value?.id,
    };
    await sdk.create('billing-items', obj);
    await ds.invalidateCache();
    ds.invalidateCache(['billing-items']);
  };
  ds.handleItemUpdate = async (item?: any, data?: any) => {
    if (!item?.id) return;
    const obj = toRawInvoiceItem({ ...data });
    await sdk.patch('billing-items', item.id, obj);
    await ds.invalidateCache();
    ds.invalidateCache(['billing-items']);
  };
  ds.handleItemDelete = async (item?: any) => {
    if (!item?.id) return;
    
    try {
      // Verify item exists before attempting deletion
      await sdk.get('billing-items', item.id);
      
      // Attempt deletion
      await sdk.delete('billing-items', item.id);
      
      // Only invalidate cache after successful deletion
      await ds.invalidateCache();
      ds.invalidateCache(['billing-items']);
    } catch (error) {
      // If item is already deleted or not found, consider it successful
      if (error?.status === 404 || error?.message?.includes('not found')) {
        console.warn('Billing item already deleted or not found:', item.id);
        await ds.invalidateCache();
        ds.invalidateCache(['billing-items']);
        return;
      }
      
      // Re-throw other errors
      throw error;
    }
  };
  ds.handlePaymentCreate = async (data?: any) => {
    if (!ds.data.value?.id) return;
    const obj = {
      type: 'private',
      ...data,
      invoice: ds.data.value?.id,
      paymentMethod: data.method?.code,
      paymentMethodType: data.method?.type,
      paymentMethodName: data.method?.label,
    };
    delete obj.method;
    await sdk.create('billing-payments', obj);
    await ds.invalidateCache();
  };
  ds.handlePaymentDelete = async (item?: any) => {
    if (!item?.id) return;
    await sdk.delete('billing-payments', item.id);
    await ds.invalidateCache();
  };
  ds.handleVoidItems = async (data?: any) => {
    await sdk.create('billing/void-transactions', data);
    await ds.invalidateCache();
    ds.invalidateCache(['billing/void-transactions']);
  };
  ds.handleReturnItems = async (data?: any) => {
    await sdk.create('billing/return-transactions', data);
    await ds.invalidateCache();
    ds.invalidateCache(['billing/return-transactions']);
  };
  return ds;
}

export function useInvoices(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: toRawInvoice,
    },
    opts,
  );
  const { select: selectFn, parseCreate: parseCreateFn } = opts;
  opts.select = data => selectFn(fromRawInvoice(data));
  const activeOrganization = useActiveOrganization();
  opts.parseCreate = data => {
    data = parseCreateFn(data);
    return {
      facility: activeOrganization.value?.id,
      ...data,
    };
  };
  const internalFilter = computed(() => ({
    ...get(filter),
    facility: activeOrganization.value?.id,
    $expand: 'createdBy,customer,organization',
    $sort: { createdAt: -1 },
  }));
  return useServiceItems('billing-invoices', internalFilter, opts?.pagination, opts?.search, opts);
}

export function fromRawCreditAccount(data: any) {
  return data;
}

export function fromRawCustomer(data: any) {
  return data;
}

export function useCustomer(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawCustomer(data));
  const internalFilter = computed(() => ({
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
  }));
  return useServiceItem('billing/customers', internalFilter, opts);
}

export function useCreditAccount(filter?: MaybeRef<string | object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );
  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawCreditAccount(data));
  const internalFilter = computed(() => ({
    ...(typeof get(filter) === 'string' ? { id: get(filter) } : (get(filter) as object)),
  }));
  const ds = useServiceItem('billing/credit-accounts', internalFilter, opts);
  const sdk = useSdk();
  ds.handleTransaction = async (data?: any) => {
    const obj = {
      ...data,
    };
    if (!obj.account) return;
    await sdk.create('billing/credit-transactions', obj);
    await ds.invalidateCache();
  };
  return ds;
}

export function useBillingPayments(filter?: MaybeRef<object>, opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseCreate: toRawPayment,
    },
    opts,
  );
  const sdk = useSdk();
  const { select: selectFn, parseCreate: parseCreateFn } = opts;
  opts.select = data => selectFn(fromRawPayment(data));
  const activeOrganization = useActiveOrganization();
  
  // Add facility filter and expand related entities
  const internalFilter = computed(() => ({
    ...get(filter),
    $sort: { createdAt: -1 },
  }));
  
  const ds = useServiceItems('billing-payments', internalFilter, opts?.search, opts?.pagination, opts);
  
  // Override the default handleCreate to add custom logic
  const originalHandleCreate = ds.handleCreate;
  ds.handleCreate = async (data?: any) => {
    const payload = parseCreateFn(data);

    // Ensure we have the required fields
    const obj = {
      ...payload,
      facility: activeOrganization.value?.id,
    };

    // If method object is provided, extract the fields
    if (data.method) {
      obj.paymentMethod = data.method.code;
      obj.paymentMethodType = data.method.type;
      obj.paymentMethodName = data.method.label;
      delete obj.method;
    }
    
    return originalHandleCreate(obj);
  };
  
  // Override handleDelete to add error handling
  const originalHandleDelete = ds.handleDelete;
  ds.handleDelete = async (item?: any) => {
    if (!item?.id) return;
    
    try {
      // Verify payment exists before attempting deletion
      await sdk.get('billing-payments', item.id);
      
      // Use the original delete handler
      return await originalHandleDelete(item);
    } catch (error: any) {
      // If payment is already deleted or not found, consider it successful
      if (error?.status === 404 || error?.message?.includes('not found')) {
        console.warn('Billing payment already deleted or not found:', item.id);
        await ds.invalidateCache();
        return;
      }
      
      // Re-throw other errors
      throw error;
    }
  };
  
  return ds;
}
