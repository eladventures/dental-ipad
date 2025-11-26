import type { MaybeRef } from 'vue';
import { computed, ref, unref } from 'vue';
import { useSdk } from '@lfh/sdk/core';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { fromRawPerson } from './person';
import { useServiceItems } from './query';

/**
 * Generic billing items filter that can be extended
 */
export interface BillingItemsFilter {
  // Core filters
  facility?: string;
  customer?: string;
  customerType?: 'company' | 'hmo' | 'government';
  startAt?: number | Date;
  endAt?: number | Date;
  coveragePaymentMethod?: 'prepaid' | 'postpaid';
  patient?: string;
  
  // Pagination
  pageNo?: number;
  pageSize?: number;
  
  // Additional filters can be added
  [key: string]: any;
}

/**
 * Transformed billing item for UI display
 */
export interface BillingItem {
  id: string;
  date: string;
  patient: {
    id: string;
    name: any; // Person name object or string
  };
  doctors: Array<{
    id: string;
    name: any; // Person name object or string
  }>;
  paymentType: string;
  serviceName: string;
  amount: number;
  // Raw data preserved for extensibility
  _raw?: any;
}

/**
 * Options for the composable
 */
export interface UseBillingItemsOptions {
  /**
   * Transform function to convert raw API data to BillingItem
   * Defaults to SOA transaction transformation for backwards compatibility
   */
  transform?: (data: any) => BillingItem;
  
  /**
   * Query builder function to convert filter to API query
   * Defaults to SOA query builder for backwards compatibility
   */
  buildQuery?: (filter: BillingItemsFilter, facility: string) => any;
  
  /**
   * Auto-populate facility from active organization
   */
  autoPopulateFacility?: boolean;
}

/**
 * Default SOA transaction transformer for backwards compatibility
 */
export function defaultSoaTransform(data: any): BillingItem {
  // More flexible transformation that handles different data structures
  const result: BillingItem = {
    id: data.id || '',
    date: '',
    patient: { id: '', name: '' },
    doctors: [],
    paymentType: '',
    serviceName: '',
    amount: 0,
    _raw: data,
  };
  
  result.date = data.invoiceCreatedAt ? new Date(data.invoiceCreatedAt).toISOString().split('T')[0] : '';
  
  // Patient - try multiple structures
  result.patient = data.$populated?.invoiceSubjectData;
  
  // Doctors/Providers - combine data from multiple sources like billing-soa-form.vue
  const doctorsMap = new Map<string, any>();
  
  // 1. Providers data - direct providers on billing items
  if (data.providersData && Array.isArray(data.providersData)) {
    data.providersData.forEach((provider: any) => {
      const uid = provider.uid || provider.id;
      if (uid) {
        doctorsMap.set(uid, {
          id: uid,
          name: provider.name ? fromRawPerson(provider.name) : 
                provider.firstName ? fromRawPerson(provider) :
                'Unknown Provider'
        });
      }
    });
  }
  
  // 2. Commissions data - doctors receiving commissions
  if (data.commissionsData && Array.isArray(data.commissionsData)) {
    data.commissionsData.forEach((commission: any) => {
      const uid = commission.uid || commission.id;
      if (uid && !doctorsMap.has(uid)) {
        doctorsMap.set(uid, {
          id: uid,
          name: commission.name ? fromRawPerson(commission.name) : 
                commission.firstName ? fromRawPerson(commission) :
                'Unknown Provider'
        });
      }
    });
  }
  
  // 3. Encounter doctors data - doctors from the medical encounter
  const encounterDoctors = data.invoiceData?.$populated?.encounterData?.$populated?.doctorsData;
  if (encounterDoctors && Array.isArray(encounterDoctors)) {
    encounterDoctors.forEach((doctor: any) => {
      const uid = doctor.uid || doctor.id;
      if (uid && !doctorsMap.has(uid)) {
        doctorsMap.set(uid, {
          id: uid,
          name: doctor.name ? fromRawPerson(doctor.name) : 
                doctor.firstName ? fromRawPerson(doctor) :
                'Unknown Doctor'
        });
      }
    });
  }
  
  // Convert map to array
  result.doctors = Array.from(doctorsMap.values());
  
  // Payment Type - from coverages
  if (data.coverages && Array.isArray(data.coverages)) {
    const paymentMethods = data.coverages.map((c: any) => {
      if (c.paymentMethod === 'prepaid') return 'Cost Plus';
      if (c.paymentMethod === 'postpaid') return 'Advances';
      if (c.insurerName) return c.insurerName;
      if (c.contractData?.insurerName) return c.contractData.insurerName;
      return 'Insurance';
    });
    result.paymentType = paymentMethods.join(', ') || 'Cash';
  } else {
    result.paymentType = data.paymentType || 'Cash';
  }
  
  // Service Name - try multiple fields (prioritize 'name' for AR reports)
  result.serviceName = data.name || data.description || data.serviceName || 'Medical Service';
  
  // Amount - try multiple fields (prioritize 'price' for AR reports)
  result.amount = data.coverageApplicable || 0;
  
  return result;
}

/**
 * Transform invoice items for SOA display
 * This is a simplified version that handles populated invoice items from SOA queries
 * 
 * @param data - Raw invoice item data from SOA query
 * @returns Formatted billing item for display
 */
export function transformSoaInvoiceItem(data: any): BillingItem {
  const result: BillingItem = {
    id: data.id || '',
    date: '',
    patient: { id: '', name: '' },
    doctors: [],
    paymentType: '',
    serviceName: '',
    amount: 0,
    _raw: data,
  };

  // Date - try invoiceCreatedAt first, then createdAt
  if (data.invoiceCreatedAt) {
    result.date = new Date(data.invoiceCreatedAt).toISOString().split('T')[0];
  } else if (data.createdAt) {
    result.date = new Date(data.createdAt).toISOString().split('T')[0];
  }

  // Patient - from populated data
  if (data.$populated?.invoiceSubjectData || data.invoiceSubjectData) {
    const patientData = data.$populated?.invoiceSubjectData || data.invoiceSubjectData;
    result.patient = {
      id: patientData.id || patientData._id || '',
      name: patientData.name || patientData
    };
  }

  // Doctors/Providers - combine from multiple sources
  const doctorsMap = new Map<string, any>();

  // 1. Providers data
  if (data.providersData && Array.isArray(data.providersData)) {
    data.providersData.forEach((provider: any) => {
      const uid = provider.uid || provider.id;
      if (uid) {
        doctorsMap.set(uid, {
          id: uid,
          name: provider.name || provider
        });
      }
    });
  }

  // 2. Commissions data
  if (data.commissionsData && Array.isArray(data.commissionsData)) {
    data.commissionsData.forEach((commission: any) => {
      const uid = commission.uid || commission.id;
      if (uid && !doctorsMap.has(uid)) {
        doctorsMap.set(uid, {
          id: uid,
          name: commission.name || commission
        });
      }
    });
  }

  // Convert map to array
  result.doctors = Array.from(doctorsMap.values());

  // Service Name - prioritize 'name' field
  result.serviceName = data.name || data.description || data.serviceName || 'Medical Service';

  // Amount - use coverageApplicable or other amount fields
  result.amount = data.coverageApplicable || data.amount || data.price || 0;

  return result;
}

/**
 * Default SOA query builder for backwards compatibility
 */
export function defaultSoaQueryBuilder(filter: BillingItemsFilter, facility: string): any {
  const query: any = {
    facility,
    finalizedAt: { $exists: true },
    invoiceType: 'medical-encounter',
    $populate: {
      // Keep the patient data population
      invoiceSubjectData: {
        service: 'medical-patients',
        localKey: 'invoiceSubject',
      },
      // From INVOICE_ITEM_POPULATE
      serviceData: {
        service: 'services',
        localKey: 'ref',
      },
      variantData: {
        service: 'inventory-variants',
        localKey: 'ref',
        $populate: {
          stock: {
            service: 'inventory-stocks',
            method: 'findOne',
            localKey: 'sku',
            foreignKey: 'variant',
            warehouse: facility,
            $select: ['id'],
          },
          stockConfiguration: {
            service: 'inventory-stock-configurations',
            key: 'sku',
            method: 'findOne',
            idField: 'variant',
            warehouse: facility,
            $select: ['id', 'commissions', 'coverages'],
          },
        },
      },
      actionCodeData: {
        service: 'action-codes',
        localKey: 'ref',
        foreignKey: 'code',
      },
      paymentsData: {
        service: 'billing-payments',
        method: 'find',
        localKey: 'id',
        foreignKey: 'item',
      },
      coveragesData: {
        service: 'insurance-contracts',
        localKey: 'coverages',
        extractKey: 'contract',
        method: 'find',
        foreignKey: 'id',
      },
      commissionsData: {
        service: 'organization-members',
        localKey: 'commissions',
        extractKey: 'provider',
        method: 'find',
        foreignKey: 'uid',
      },
      servicesPerformedData: {
        service: 'service-performed',
        method: 'find',
        localKey: 'id',
        foreignKey: 'group',
      },
      disbursementsData: {
        service: 'billing-expenses',
        method: 'find',
        localKey: 'id',
        foreignKey: 'billingItem',
        type: 'disbursement',
        'metadata.type': 'doctor-commission',
      },
    },
  };

  // Date range filtering
  if (filter.startAt && filter.endAt) {
    const startTime = typeof filter.startAt === 'number' ? filter.startAt : new Date(filter.startAt).getTime();
    const endTime = typeof filter.endAt === 'number' ? filter.endAt : new Date(filter.endAt).getTime();
    
    query.finalizedAt = { 
      $gte: startTime, 
      $lte: endTime 
    };
    query.$sort = { finalizedAt: -1 };
  }

  // Patient search
  if (filter.patient) {
    query.invoiceSubject = filter.patient;
  }

  // Partner filtering (matching web/cms BILLING_FILTER_QUERY_BUILDER_MAP.partners logic)
  if (filter.customer && filter.customerType) {
    const checker = filter.customer;
    
    if (filter.customerType === 'company') {
      query['coverages.insurerType'] = 'corporate-partner';
      query['coverages.contract'] = checker;
      if (filter.coveragePaymentMethod) {
        query['coverages.paymentMethod'] = filter.coveragePaymentMethod;
      }
    } else if (filter.customerType === 'government') {
      query['coverages.insurerType'] = 'insurance';
      query['coverages.insurerSubtype'] = 'government';
      query['coverages.contract'] = checker;
    } else if (filter.customerType === 'hmo') {
      query['coverages.insurerType'] = 'insurance';
      query['coverages.insurerSubtype'] = 'hmo';
      query['coverages.contract'] = checker;
    }
  }

  // Pagination
  if (filter.pageNo && filter.pageSize) {
    query.$limit = filter.pageSize;
    query.$skip = (filter.pageNo - 1) * filter.pageSize;
  }

  return query;
}

/**
 * Simplified composable for fetching billing items
 * 
 * @param filter - Reactive or static filter object
 * @param options - Configuration options
 * @returns Composable with manual fetch control
 */
export function useBillingItems(
  filter: MaybeRef<BillingItemsFilter> = ref({}),
  options: UseBillingItemsOptions = {}
) {
  const {
    transform = defaultSoaTransform,
    buildQuery = defaultSoaQueryBuilder,
    autoPopulateFacility = true,
  } = options;
  
  const sdk = useSdk() as any; // SDK types are not properly exported
  const activeOrganization = useActiveOrganization();
  
  // State
  const loading = ref(false);
  const error = ref<string | null>(null);
  const items = ref<BillingItem[]>([]);
  const totalItems = ref(0);
  const lastQuery = ref<any>(null);
  
  // Check if filter has minimum required fields
  const isFilterComplete = computed(() => {
    const currentFilter = unref(filter);
    const facility = autoPopulateFacility ? activeOrganization.value?.id : currentFilter.facility;
    
    // Minimum requirements: facility and some filtering criteria
    if (!facility) return false;
    
    // Check if we have meaningful filter criteria
    const hasDateRange = currentFilter.startAt && currentFilter.endAt;
    const hasCustomer = currentFilter.customer && currentFilter.customerType;
    const hasPatient = !!currentFilter.patient;
    
    return hasDateRange || hasCustomer || hasPatient;
  });
  
  // Manual fetch function
  const fetch = async (forceFilter?: BillingItemsFilter) => {
    const currentFilter = forceFilter || unref(filter);
    const facility = autoPopulateFacility ? activeOrganization.value?.id : currentFilter.facility;
    
    console.log('[useBillingItems] fetch called with filter:', currentFilter);
    console.log('[useBillingItems] facility:', facility);
    
    if (!facility) {
      error.value = 'No facility available';
      console.warn('[useBillingItems] No facility available, aborting fetch');
      return;
    }
    
    try {
      loading.value = true;
      error.value = null;
      
      // Build query
      const query = buildQuery(currentFilter, facility);
      lastQuery.value = query;
      console.log('[useBillingItems] Built query:', query);
      
      // Make API call
      const response = await sdk.list('billing-items', query);
      console.log('[useBillingItems] API response:', response);
      
      // Post-process items to populate providers data (similar to old implementation)
      const processedItems = await Promise.all(
        (response.data || []).map(async (item: any) => {
          // Populate providers data if providers array exists
          if (facility && item.providers && Array.isArray(item.providers) && item.providers.length > 0) {
            const memberQuery = {
              organization: facility,
              uid: { $in: item.providers },
              $select: ['id', 'uid', 'name', 'roles']
            };
            
            try {
              const providersResponse = await sdk.list('organization-members', memberQuery);
              item.providersData = providersResponse.data || [];
            } catch (error) {
              console.warn('Failed to fetch providers data:', error);
              item.providersData = [];
            }
          }
          
          // Normalize commissions data (already populated by query)
          if (item.commissions && Array.isArray(item.commissions)) {
            item.commissions = item.commissions.map((c: any) => {
              c.providerData = item.commissionsData?.find((cd: any) => c.provider === cd.uid);
              return c;
            });
          }
          
          return item;
        })
      );
      
      // Transform items
      const transformedItems = processedItems.map((item: any) => transform(item));
      
      items.value = transformedItems;
      totalItems.value = response.total || 0;
      
    } catch (err: any) {
      error.value = err.message || 'Failed to load billing items';
      items.value = [];
      totalItems.value = 0;
    } finally {
      loading.value = false;
    }
  };
  
  // Clear function
  const clear = () => {
    items.value = [];
    totalItems.value = 0;
    error.value = null;
    lastQuery.value = null;
  };
  
  return {
    // State
    loading,
    error,
    items,
    totalItems,
    
    // Computed
    hasItems: computed(() => items.value.length > 0),
    isEmpty: computed(() => !loading.value && items.value.length === 0),
    isFilterComplete,
    
    // Methods
    fetch,
    clear,
    refresh: () => fetch(),
    
    // Debugging
    lastQuery: computed(() => lastQuery.value),
  };
}

/**
 * SOA (Statement of Account) creation data structure from form
 */
export interface CreateSoaData {
  facility: string;
  type: 'insurance-contract' | 'corporate-contract';
  externalSOAId: string;
  customer: string;
  invoiceItems: string[];
  startAt: number;
  endAt: number;
  receivedAt: number;
  paymentTerms: string;
}

/**
 * Transform function that passes SOA data directly without modification
 * This ensures all fields from the form are preserved
 */
export function toRawSoaDirect(data: CreateSoaData) {
  // Direct pass-through to preserve all fields
  return {
    facility: data.facility,
    type: data.type,
    externalSOAId: data.externalSOAId,
    customer: data.customer,
    invoiceItems: data.invoiceItems,
    startAt: data.startAt,
    endAt: data.endAt,
    receivedAt: data.receivedAt,
    paymentTerms: data.paymentTerms,
  };
}

/**
 * Composable for SOA management using the standard service pattern
 * 
 * @param filter - Optional filter for listing SOAs
 * @param opts - Additional options
 * @returns Standard service composable with create, update, delete operations
 */
export function useSoas(filter?: MaybeRef<object>, opts?: any) {
  const activeOrganization = useActiveOrganization();
  
  opts = Object.assign(
    {
      select: (v: any) => v,
      parseCreate: toRawSoaDirect, // Use direct pass-through
      toastCreateSuccess: 'SOA created successfully',
      toastCreateError: 'Failed to create SOA',
    },
    opts,
  );
  
  opts.parseUpdate ||= opts.parseCreate;
  
  // Override parseCreate to ensure facility is set if not provided
  const originalParseCreate = opts.parseCreate;
  opts.parseCreate = (data: any) => {
    const obj = originalParseCreate(data);
    // Only set facility if not already provided
    if (!obj.facility && activeOrganization.value?.id) {
      obj.facility = activeOrganization.value.id;
    }
    return obj;
  };
  
  // Invalidate cache on create
  opts.onCreated = (_item: any, ctx: any) => ctx.invalidateCache(['billing-soas']);
  
  // Invalidate cache on update to refresh the list
  opts.onUpdated = (_item: any, ctx: any) => ctx.invalidateCache(['billing-soas']);
  
  const internalFilter = computed(() => ({
    ...unref(filter),
    $sort: { createdAt: -1 },
  }));
  
  // Use the standard service pattern
  return useServiceItems('billing-soas', internalFilter, undefined, undefined, opts);
}

/**
 * Backwards-compatible wrapper that mimics original useSoaTransactions behavior
 */
export function useSoaTransactions(
  criteria: MaybeRef<BillingItemsFilter>,
  _options: { enabled?: MaybeRef<boolean>; debounceMs?: number } = {}
) {
  const composable = useBillingItems(criteria);
  
  // For backwards compatibility, return similar structure
  return {
    ...composable,
    transactions: composable.items,
    hasTransactions: composable.hasItems,
    
    // Selection management (if needed, can be added separately)
    selectedTransactionIds: ref<string[]>([]),
    selectedTransactions: computed(() => []),
    toggleTransaction: () => {},
    toggleAllTransactions: () => {},
    clearSelection: () => {},
    hasSelection: computed(() => false),
    isAllSelected: computed(() => false),
    isPartiallySelected: computed(() => false),
  };
}