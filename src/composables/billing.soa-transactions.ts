import type { MaybeRef } from 'vue';
import { computed, ref, watch } from 'vue';
import { get, useDebounceFn } from '@vueuse/core';
import { useSdk } from '@lfh/sdk/core';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { fromRawData } from './utils';
import { fromRawPerson } from './person';

export interface SoaTransactionCriteria {
  customer?: string;
  customerType?: 'company' | 'hmo' | 'government';
  startAt?: number | Date;
  endAt?: number | Date;
  coveragePaymentMethod?: 'prepaid' | 'postpaid';
  patient?: string;
  pageNo?: number;
  pageSize?: number;
}

export interface SoaTransaction {
  id: string;
  date: string;
  patient: {
    id: string;
    name: string;
  };
  doctors: Array<{
    id: string;
    name: string;
  }>;
  paymentType: string;
  serviceName: string;
  amount: number;
  _selected?: boolean;
}

export function fromRawSoaTransaction(data: any): SoaTransaction {
  return fromRawData(
    [
      ['id'],
      ['finalizedAt', 'date', (val: any) => new Date(val).toISOString().split('T')[0]],
      [
        'invoiceSubjectData', 
        'patient', 
        (val: any) => ({
          id: val?.id || '',
          name: val ? fromRawPerson(val.name || {}) : { firstName: '', lastName: '' }
        })
      ],
      [
        'commissionsData',
        'doctors',
        (val: any) => val?.map((c: any) => ({
          id: c?.uid || '',
          name: c ? fromRawPerson(c.name || {}) : { firstName: '', lastName: '' }
        })) || []
      ],
      [
        'coverages',
        'paymentType',
        (val: any) => {
          if (!val || !Array.isArray(val) || val.length === 0) return '';
          const paymentMethods = val.map((c: any) => {
            if (c.paymentMethod === 'prepaid') return 'Cost Plus';
            if (c.paymentMethod === 'postpaid') return 'Advances';
            return c.insurerName || 'Unknown';
          });
          return paymentMethods.join(', ');
        }
      ],
      ['name', 'serviceName'],
      ['summary.amountDue', 'amount', (val: any) => val || 0],
    ],
    data,
  );
}

/**
 * Composable for loading SOA transactions based on form criteria
 * Replicates web/cms getInvoiceItemsReport logic with modern Vue 3 patterns
 */
export function useSoaTransactions(
  criteria: MaybeRef<SoaTransactionCriteria>,
  options: {
    enabled?: MaybeRef<boolean>;
    debounceMs?: number;
  } = {}
) {
  const { enabled = ref(true), debounceMs = 300 } = options;
  
  const sdk = useSdk();
  const activeOrganization = useActiveOrganization();
  
  const loading = ref(false);
  const error = ref<string | null>(null);
  const transactions = ref<SoaTransaction[]>([]);
  const totalItems = ref(0);

  // Build query based on criteria (matching web/cms logic)
  const buildQuery = (criteriaValue: SoaTransactionCriteria) => {
    const facility = activeOrganization.value?.id;
    if (!facility) return null;

    const query: any = {
      facility,
      finalizedAt: { $exists: true },
      invoiceType: 'medical-encounter',
      $populate: {
        invoiceSubjectData: {
          service: 'medical-patients',
          localKey: 'invoiceSubject',
        },
        commissionsData: {
          service: 'organization-members',
          localKey: 'commissions',
          extractKey: 'provider',
          method: 'find',
          foreignKey: 'uid',
          $select: ['id', 'uid', 'name'],
        },
        coveragesData: {
          service: 'insurance-contracts',
          localKey: 'coverages',
          extractKey: 'contract',
          method: 'find',
          foreignKey: 'id',
        },
      },
    };

    // Date range filtering
    if (criteriaValue.startAt && criteriaValue.endAt) {
      query.finalizedAt = { 
        $gte: criteriaValue.startAt, 
        $lte: criteriaValue.endAt 
      };
      query.$sort = { finalizedAt: -1 };
    }

    // Patient search
    if (criteriaValue.patient) {
      query.invoiceSubject = criteriaValue.patient;
    }

    // Partner filtering (matching web/cms BILLING_FILTER_QUERY_BUILDER_MAP.partners logic)
    if (criteriaValue.customer && criteriaValue.customerType) {
      const checker = criteriaValue.customer;
      
      if (criteriaValue.customerType === 'company') {
        query['coverages.insurerType'] = 'corporate-partner';
        query['coverages.contract'] = checker;
        if (criteriaValue.coveragePaymentMethod) {
          query['coverages.paymentMethod'] = criteriaValue.coveragePaymentMethod;
        }
      } else if (criteriaValue.customerType === 'government') {
        query['coverages.insurerType'] = 'insurance';
        query['coverages.insurerSubtype'] = 'government';
        query['coverages.contract'] = checker;
      } else if (criteriaValue.customerType === 'hmo') {
        query['coverages.insurerType'] = 'insurance';
        query['coverages.insurerSubtype'] = 'hmo';
        query['coverages.contract'] = checker;
      }
    }

    // Pagination
    if (criteriaValue.pageNo && criteriaValue.pageSize) {
      query.$limit = criteriaValue.pageSize;
      query.$skip = (criteriaValue.pageNo - 1) * criteriaValue.pageSize;
    }

    return query;
  };

  // Debounced API call function
  const debouncedLoadTransactions = useDebounceFn(async (criteriaValue: SoaTransactionCriteria) => {
    console.log('🚀 Loading transactions with criteria:', criteriaValue);
    console.log('🔍 Enabled state:', get(enabled));
    
    if (!get(enabled)) {
      console.log('⏭️ Transaction loading disabled, skipping');
      return;
    }

    const query = buildQuery(criteriaValue);
    console.log('📋 Built query:', query);
    
    if (!query) {
      console.log('❌ No query built - organization not available');
      error.value = 'Organization not available';
      return;
    }

    try {
      loading.value = true;
      error.value = null;
      console.log('📡 Making API call to billing-items service...');

      const response = await sdk.list('billing-items', query);
      console.log('📥 API response received:', {
        itemsCount: response.data?.length || 0,
        total: response.total || 0,
        response
      });
      
      // Transform response similar to web/cms normalizePopulated logic
      const items = (response.data || []).map((item: any) => {
        console.log('🔄 Processing item:', item);
        
        // Enhance item with populated data relationships
        if (item.coverages && item.coveragesData) {
          item.coverages = item.coverages.map((cov: any) => {
            const contractData = item.coveragesData.find((c: any) => cov.contract === c.id);
            return {
              ...cov,
              contractData,
              insurerName: cov.insurerName || contractData?.insurerName,
            };
          });
        }

        if (item.commissions && item.commissionsData) {
          item.commissions = item.commissions.map((c: any) => {
            const providerData = item.commissionsData.find((cd: any) => c.provider === cd.uid);
            return {
              ...c,
              providerData,
            };
          });
        }

        const transformed = fromRawSoaTransaction(item);
        console.log('✨ Transformed item:', transformed);
        return transformed;
      });

      console.log('✅ Final processed transactions:', items);
      transactions.value = items;
      totalItems.value = response.total || 0;
    } catch (err: any) {
      console.error('❌ Transaction loading error:', err);
      error.value = err.message || 'Failed to load transactions';
      transactions.value = [];
      totalItems.value = 0;
    } finally {
      loading.value = false;
      console.log('🏁 Transaction loading completed');
    }
  }, debounceMs);

  // Watch both criteria and enabled state with combined watcher
  watch(
    () => ({ criteria: get(criteria), enabled: get(enabled) }),
    ({ criteria: criteriaValue, enabled: isEnabled }) => {
      if (criteriaValue && isEnabled) {
        debouncedLoadTransactions(criteriaValue);
      }
    },
    { deep: true, immediate: true }
  );

  // Selection management
  const selectedTransactionIds = ref<string[]>([]);
  
  const selectedTransactions = computed(() => 
    transactions.value.filter(t => selectedTransactionIds.value.includes(t.id))
  );

  const toggleTransaction = (transactionId: string) => {
    const index = selectedTransactionIds.value.indexOf(transactionId);
    if (index > -1) {
      selectedTransactionIds.value.splice(index, 1);
    } else {
      selectedTransactionIds.value.push(transactionId);
    }
  };

  const toggleAllTransactions = () => {
    if (selectedTransactionIds.value.length === transactions.value.length) {
      selectedTransactionIds.value = [];
    } else {
      selectedTransactionIds.value = transactions.value.map(t => t.id);
    }
  };

  const clearSelection = () => {
    selectedTransactionIds.value = [];
  };

  return {
    // Data
    loading,
    error,
    transactions,
    totalItems,
    
    // Selection
    selectedTransactionIds,
    selectedTransactions,
    toggleTransaction,
    toggleAllTransactions,
    clearSelection,
    
    // Computed
    hasTransactions: computed(() => transactions.value.length > 0),
    hasSelection: computed(() => selectedTransactionIds.value.length > 0),
    isAllSelected: computed(() => 
      transactions.value.length > 0 && 
      selectedTransactionIds.value.length === transactions.value.length
    ),
    isPartiallySelected: computed(() => 
      selectedTransactionIds.value.length > 0 && 
      selectedTransactionIds.value.length < transactions.value.length
    ),
    
    // Methods
    refresh: () => {
      const criteriaValue = get(criteria);
      if (criteriaValue) {
        debouncedLoadTransactions(criteriaValue);
      }
    },
  };
}