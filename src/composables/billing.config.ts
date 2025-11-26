import { useServiceItem } from './query';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed } from 'vue';

export function useConfig(opts?: any) {
  opts = Object.assign(
    {
      select: v => v,
      parseUpdate: v => v,
    },
    opts,
  );
  const { select: selectFn, parseUpdate: parseUpdateFn } = opts;
  opts.select = data =>
    selectFn({
      revenueQuota: !!data?.configBilling?.revenueQuota,
      requireInvoiceOr: !!data?.configBilling?.requireInvoiceOR,
      enableSequentialInvoiceTransactionNo:
        !!data?.configBilling?.sequentialInvoiceTransactionNoCounter,
      enableSequentialVoidTransactionNo: !!data?.configBilling?.sequentialVoidTransactionNoCounter,
      enableSequentialReturnTransactionNo:
        !!data?.configBilling?.sequentialReturnTransactionNoCounter,
      allowPriceEditing: !data?.configBilling?.disallowPriceEditing,
    });
  opts.parseUpdate = data => {
    data = parseUpdateFn(data);
    data = {
      configBilling: {
        revenueQuota: data?.revenueQuota,
        requireInvoiceOR: data?.requireInvoiceOr,
        sequentialInvoiceTransactionNoCounter: data?.enableSequentialInvoiceTransactionNo,
        sequentialVoidTransactionNoCounter: data?.enableSequentialVoidTransactionNo,
        sequentialReturnTransactionNoCounter: data?.enableSequentialReturnTransactionNo,
        disallowPriceEditing:
          data?.allowPriceEditing != null ? !data?.allowPriceEditing : undefined,
      },
    };
    return data;
  };

  const activeOrganization = useActiveOrganization();
  const activeOrgId = computed(() => activeOrganization.value?.id);
  return useServiceItem('organizations', activeOrgId, opts);
}
