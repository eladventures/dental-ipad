import type { MaybeRef } from 'vue';
import { useDataTableFromListProps as useService, useServiceList, useSdk } from '@lfh/sdk/core';
import {
  useBillingPaymentMethodListProps,
  useBillingDiscountTypeProps,
  useBillingTaxTypeListProps,
} from '@lfh/sdk/billing';
import { useArrayMap, get } from '@vueuse/core';
import { usePatients, useRecords } from '#/composables/emr';
import { useCustomer, useCreditAccount, useInvoice } from '#/composables/billing';
import { toFieldConfigOptions } from '#/composables/utils';
import { useOrganizationBranchListProps } from '@lfh/sdk/organizations';
import { computed } from 'vue';
import { toast } from '@lfh/ui/components/data/toast';
import { useMedicineListProps } from '@lfh/sdk/medicines';
import { useProducts } from '#/composables/inventory';
import { useInventoryStockRoomListProps } from '@lfh/sdk/inventory';
import { useServices } from '#/composables/services';
import { useRouter } from 'vue-router';
import { useConfig } from './billing.config';
import { useActiveFacility } from './facility';
import { useAuthConfirmation } from './auth';
import { useMembers } from '#/composables/facility';
import { useIcds } from '#/composables/icd';

export function useInvoiceWorkspace(transactionId: MaybeRef<string>, opts?: { redirect: boolean }) {
  opts = Object.assign({}, opts);

  const router = useRouter();

  const { data: config } = useConfig();
  const {
    data: invoice,
    handleRefetch: handleRefetchInvoice,
    handleUpdate: handleInvoiceUpdate,
    handleDelete: handleInvoiceDelete,
    handleVoidItems: handleInvoiceVoidItems,
    handleReturnItems: handleInvoiceReturnItems,
    handleItemCreate,
    handleItemUpdate,
    handleItemDelete,
    handlePaymentCreate,
    handlePaymentDelete,
  } = useInvoice(get(transactionId), {
    includeItems: true,
    includePayments: true,
    invalidateRootService: true,
  });

  const onVoidItems = (data: any) => {
    console.warn('onVoidItems', data);
    handleInvoiceVoidItems(data);
  };
  const onReturnItems = (data: any) => {
    console.warn('onReturnItems', data);
    handleInvoiceReturnItems(data);
  };
  const onInvoiceUpdate = (data: any) =>
    handleInvoiceUpdate(data)
      .then(() => toast.success('Invoice updated'))
      .catch(error => {
        console.error('Failed to update invoice', error);
        toast.error(`Failed to update invoice. ${error.message}`);
      });
  const onDeleteInvoice = async () => {
    try {
      // Add a small delay to ensure all UI states are properly set
      await new Promise(resolve => setTimeout(resolve, 100));
      
      await handleInvoiceDelete();
      toast.success('Invoice deleted');
      router.push({ name: 'billing-pos' });
    } catch (error) {
      console.error('Failed to delete invoice', error);
      
      // Handle common error cases more gracefully
      if (error?.status === 404 || error?.message?.includes('not found')) {
        toast.warning('Invoice was already deleted');
        router.push({ name: 'billing-pos' });
      } else if (error?.message?.includes('Billing item not found')) {
        toast.warning('Transaction deleted successfully despite billing item synchronization issue');
        router.push({ name: 'billing-pos' });
      } else {
        toast.error(`Failed to delete invoice. ${error.message}`);
      }
    }
  };
  const onFinalizeInvoice = () =>
    handleInvoiceUpdate({ finalize: true })
      .then(invoice => opts.onInvoiceFinalized?.(invoice))
      .catch(error => {
        console.error('Failed to finalize invoice', error);
        toast.error(`Failed to finalize invoice. ${error.message}`);
      });
  const onPaymentCreate = (data: any) =>
    handlePaymentCreate(data)
      .then(() => toast.success('Payment created'))
      .catch(error => {
        console.error('Failed to create payment', error);
        toast.error(`Failed to create payment. ${error.message}`);
      });
  const onPaymentDelete = (item: any) =>
    handlePaymentDelete(item)
      .then(() => toast.success('Payment deleted'))
      .catch(error => {
        console.error('Failed to delete payment', error);
        toast.error(`Failed to delete payment. ${error.message}`);
      });

  const paymentMethodsProps = useService(useBillingPaymentMethodListProps());
  const paymentMethods = useArrayMap(
    () => paymentMethodsProps.items,
    item => ({
      type: item.type,
      label: item.name || item.label || item.code,
      code: item.code,
    }),
  );

  // customer section
  const { handleCreate: handleCreateCustomer } = usePatients(undefined, { enabled: () => false });
  const customer = computed(() => invoice.value?.customer);
  const { data: customerProfile, handleRefetch: handleRefetchCustomerProfile } = useCustomer(
    computed(() => ({
      identifier: customer.value?.id,
    })),
    { enabled: q => !!q.identifier },
  );
  const {
    data: customerCreditAccount,
    handleCreate: handleCreateCreditAccount,
    handleTransaction,
  } = useCreditAccount(
    computed(() => ({
      customer: customerProfile.value?.id,
    })),
    { enabled: q => !!q.customer },
  );
  const onCustomerCreate = async (data: any) => {
    try {
      const customer = await handleCreateCustomer(data);
      await onInvoiceUpdate({ customer });
    } catch (error) {
      console.error('Failed to create customer', error);
      toast.error(`Failed to create customer. ${error.message}`);
    }
  };
  const customerCardProps = {
    onCreate: onCustomerCreate,
    customers: toFieldConfigOptions(usePatients()),
  };

  const { confirm } = useAuthConfirmation();
  const { data: activeOrganization } = useActiveFacility();
  const onTransaction = async data => {
    try {
      const confirmed = await confirm();
      if (!confirmed) return;
      if (!customerCreditAccount.value?.id) {
        const account = await handleCreateCreditAccount({
          customer: customerProfile.value?.id || {
            identifier: customer.value.id,
            'owner.organization': activeOrganization.value.id,
          },
          currency: data.currency || 'php',
        });
        data = {
          ...data,
          account: account.id,
          currency: data.currency || account.currency,
        };
        if (data.source) data.source = { ...data.source, ref: account.id };
        await handleRefetchCustomerProfile();
      }
      await handleTransaction(data);
      toast.success('Successfully processed transaction');
    } catch (error) {
      console.error('Failed to process transaction', error);
      toast.error(`Failed to process transaction. ${error.message}`);
    }
  };
  const sdk = useSdk();
  const onAuthenticate = async creds =>
    sdk.authnWithEmail(creds.username, creds.password).catch(error => {
      console.error('Failed to authenticate', error);
      toast.error(`Failed to authenticate. ${error.message}`);
    });

  // invoice actions section
  const { data: recordsPaginated, handleCreate: handleRecordCreate } = useRecords(
    computed(() => ({
      patient: customer.value?.id,
      type: 'medication-order',
    })),
    { enabled: q => !!q.patient },
  );
  const prescriptions = computed(() => recordsPaginated.value?.data || []);
  const icdCodes = toFieldConfigOptions(useIcds());
  const medicines = toFieldConfigOptions(useServiceList(useMedicineListProps()));
  const onCreatePrescription = async (data: any) => {
    try {
      if (!customer.value?.id) {
        throw new Error('Customer is required');
      }
      data = {
        ...data,
        patient: customer.value?.id,
        type: 'medication-order',
      };
      const record: any = await handleRecordCreate(data);
      record.items = record.items.map((item, ind) => ({
        ...item,
        product: data.items[ind].product,
        productQuantity: data.items[ind].productQuantity,
        productIsAlternative: data.items[ind].productIsAlternative,
      }));
      await onSelectPrescription(record);
    } catch (error) {
      console.error('Failed to create prescription', error);
      toast.error(`Failed to create prescription. ${error.message}`);
    }
  };
  const onSelectPrescription = async (prescription: any) => {
    try {
      const stats = { added: 0, skipped: 0 };
      const items = prescription?.items || [];
      for (const item of items) {
        if (!item.genericName || !item.product?.id) {
          stats.skipped++;
          continue;
        }
        const product = item.product;
        const quantityParsed = item.productQuantity ?? parseInt(item.dispense);
        const quantity = Number.isNaN(quantityParsed) ? 1 : quantityParsed;
        await handleItemCreate({
          invoice: invoice.value.id,
          type: 'inventory-variant',
          ref: product.id,
          quantity,
          metadata: {
            prescription: {
              id: prescription.id,
            },
            prescriptionItem: {
              id: item.id,
              genericName: item.genericName,
              brandName: item.brandName,
            },
            isAlternative: !!item.productIsAlternative,
          },
        });
        stats.added++;
      }
      toast.success(`Added ${stats.added} items (skipped: ${stats.skipped})`);
    } catch (error) {
      console.error('Failed to select prescription', error);
      toast.error(`Failed to select prescription. ${error.message}`);
    }
  };

  // metadata section
  const metadataProps = {
    branches: toFieldConfigOptions(useServiceList(useOrganizationBranchListProps())),
    requireOrNumber: computed(() => config.value.requireInvoiceOr),
  };

  // products
  const { data: productsPaginated, ...productsTableProps } = useProducts(
    {
      sellable: true,
      archivedAt: null,
    },
    {
      includeStocks: true,
      includeCoverages: true,
    },
  );
  productsTableProps.itemsTotal = computed(() => productsPaginated.value?.total);
  productsTableProps.filterLocal = false;
  productsTableProps.searchLocal = false;
  productsTableProps.stockRooms = toFieldConfigOptions(
    useServiceList(useInventoryStockRoomListProps()),
    {
      select: v => ({ id: v.name, name: v.name }),
    },
  );
  productsTableProps.onBarcodeScan = async (barcode: string) => {
    try {
      console.warn('onBarcodeScan', barcode);
    } catch (error) {
      console.error('Failed to scan barcode', error);
      toast.error(`Failed to scan barcode. ${error.message}`);
    }
  };
  productsTableProps.actions ||= [];
  productsTableProps.actions.push({
    name: 'select',
    scope: 'item',
    disabled: item => item.stock?.quantity < 1,
    handler: async item => {
      try {
        if (item.stock?.quantity < 1) {
          toast.error('Item is out of stock');
          return;
        }
        console.log('select product', item);
        await handleItemCreate({
          invoice: invoice.value.id,
          type: 'inventory-variant',
          ref: item.id,
        });
      } catch (error) {
        console.error('Failed to add item', error);
        toast.error(`Failed to add item. ${error.message}`);
      }
    },
  });

  // services
  const { data: servicesPaginated, ...servicesTableProps } = useServices(undefined, {
    includeCoverages: true,
  });
  servicesTableProps.itemsTotal = computed(() => servicesPaginated.value?.total);
  servicesTableProps.filterLocal = false;
  servicesTableProps.searchLocal = false;
  servicesTableProps.actions ||= [];
  servicesTableProps.actions.push({
    name: 'select',
    scope: 'item',
    handler: async item => {
      try {
        await handleItemCreate({
          invoice: invoice.value.id,
          type: 'service',
          ref: item.id,
        });
      } catch (error) {
        console.error('Failed to add item', error);
        toast.error(`Failed to add item. ${error.message}`);
      }
    },
  });

  // items
  const itemsTableProps = {
    taxRates: toFieldConfigOptions(useServiceList(useBillingTaxTypeListProps()), {
      select: v => ({ id: v.code, ...v }),
    }),
    discounts: toFieldConfigOptions(useServiceList(useBillingDiscountTypeProps())),
    onUpdate: (item, data) => handleItemUpdate(item, data),
    onDelete: item => handleItemDelete(item),
    disablePriceEdit: computed(() => !config.value.allowPriceEditing),
  };

  // accreditation
  const accreditation = null;
  const terminal = null;

  // commissions
  const commissions = computed(
    () =>
      invoice.value?.items?.map(item => {
        const privateRate = item.commissions?.find(c => c.type === 'private');
        const governmentRate = item.commissions?.find(
          c => c.type === 'insured' && c.subtype === 'government',
        );
        const hmoRate = item.commissions?.find(c => c.type === 'insured' && c.subtype === 'hmo');
        const companyRate = item.commissions?.find(c => c.type === 'company');
        const obj: any = {
          id: item.id,
          item,
          provider:
            privateRate?.provider ||
            governmentRate?.provider ||
            hmoRate?.provider ||
            companyRate?.provider,
          privateRateType: privateRate?.rateType,
          privateRate: privateRate?.rate,
          governmentRateType: governmentRate?.rateType,
          governmentRate: governmentRate?.rate,
          hmoRateType: hmoRate?.rateType,
          hmoRate: hmoRate?.rate,
          companyRateType: companyRate?.rateType,
          companyRate: companyRate?.rate,
        };
        return obj;
      }) || [],
  );
  const providers = toFieldConfigOptions(useMembers());
  const onUpdateCommissions = async commissionsdata => {
    const hasValidValue = val => typeof val === 'number' && val > 0;
    const payloaddata =
      commissionsdata?.map(cdata => {
        if (!cdata.provider?.id) {
          return { item: cdata.item, commissions: [] };
        }
        const commissions = [];
        if (hasValidValue(cdata.privateRate)) {
          const rateType = cdata.privateRateType || 'percentage';
          const rate = cdata.privateRate ?? 0;
          commissions.push({
            type: 'private',
            providerType: 'doctor',
            provider: cdata.provider?.id,
            percentage: rateType === 'percentage' ? rate : undefined,
            amount: rateType === 'amount' ? rate : undefined,
          });
        }
        if (hasValidValue(cdata.governmentRate)) {
          const rateType = cdata.governmentRateType || 'percentage';
          const rate = cdata.governmentRate ?? 0;
          commissions.push({
            type: 'insured',
            subtype: 'government',
            providerType: 'doctor',
            provider: cdata.provider?.id,
            percentage: rateType === 'percentage' ? rate : undefined,
            amount: rateType === 'amount' ? rate : undefined,
          });
        }
        if (hasValidValue(cdata.hmoRate)) {
          const rateType = cdata.hmoRateType || 'percentage';
          const rate = cdata.hmoRate ?? 0;
          commissions.push({
            type: 'insured',
            subtype: 'hmo',
            providerType: 'doctor',
            provider: cdata.provider?.id,
            percentage: rateType === 'percentage' ? rate : undefined,
            amount: rateType === 'amount' ? rate : undefined,
          });
        }
        if (hasValidValue(cdata.companyRate)) {
          const rateType = cdata.companyRateType || 'percentage';
          const rate = cdata.companyRate ?? 0;
          commissions.push({
            type: 'company',
            providerType: 'doctor',
            provider: cdata.provider?.id,
            percentage: rateType === 'percentage' ? rate : undefined,
            amount: rateType === 'amount' ? rate : undefined,
          });
        }
        return { item: cdata.item, commissions };
      }) || [];
    if (!payloaddata?.length) {
      toast.error('No commissions to update');
      return;
    }
    await Promise.allSettled(
      payloaddata.map(async cdata => {
        await sdk.patch('billing-items', cdata.item.id, { commissions: cdata.commissions });
      }),
    );
    await handleRefetchInvoice();
    toast.success('Commissions updated');
  };

  return {
    config,

    invoice,

    customerCardProps,
    creditAccount: customerCreditAccount,

    accreditation,
    terminal,

    prescriptions,
    icdCodes,
    medicines,
    onCreatePrescription,
    onSelectPrescription,

    commissions,
    providers,
    onUpdateCommissions,

    metadataProps,
    itemsTableProps,

    paymentMethods,

    products: computed(() => productsPaginated.value?.data),
    productsTableProps,
    services: computed(() => servicesPaginated.value?.data),
    servicesTableProps,

    onUpdateInvoice: onInvoiceUpdate,
    onDeleteInvoice,
    onFinalizeInvoice,
    onVoidItems,
    onReturnItems,

    onCreatePayment: onPaymentCreate,
    onDeletePayment: onPaymentDelete,

    onTransaction,
    onAuthenticate,
  };
}
