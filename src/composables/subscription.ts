import { computed } from 'vue';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useServiceItems } from './query';
import { useSdk } from '@lfh/sdk/core';
import { useMutation } from '@tanstack/vue-query';
import { toast } from '@lfh/ui/components/data/toast';

/**
 * Module to subscription field mapping
 * Maps module names used in routeConfig to subscription boolean fields
 */
const MODULE_SUBSCRIPTION_MAP = {
  // Core modules - always available
  registration: null, // Core functionality, always available
  medicalRecords: null, // Core EMR, always available
  onlineBooking: 'onlineBooking', // Online booking is subscription-based
  billing: null, // Core billing, always available
  
  // Subscription-based modules
  ris: 'ris', // Radiology Information System
  lis: 'lis', // Laboratory Information System
  pme: 'pme', // Pre-employment Medical Examination
  inventory: 'inventory',
  pharmacy: 'pharmacy',
  procedures: 'pme', // Procedures are part of PME module
  insurance: 'philhealthEclaims', // Insurance module uses Philhealth
  dental: 'dental', // Dental module
  hris: 'hris', // Human Resources Information System
  prm: 'prm', // Patient Relationship Management
  syncbase: 'syncbase', // Syncbase module
  billingPOS: 'billingPOS', // Point of Sale billing
  billingTaxCompliancePH: 'billingTaxCompliancePH', // Philippine tax compliance
  inventoryImportAI: 'inventoryImportAI', // AI inventory import
  philhealthKonsulta: 'philhealthKonsulta', // Philhealth Konsulta
  chatSupport: 'chatSupport', // Chat support
  clinicWebsite: 'clinicWebsite', // Clinic website
} as const;

/**
 * Composable to fetch and check subscription data from /subscriptions API endpoint
 */
export function useModuleSubscriptionAccess() {
  const activeOrganization = useActiveOrganization();
  
  // Fetch subscription data from the API
  const activeOrgId = computed(() => activeOrganization.value?.id);
  
  // Use useServiceItems to fetch subscriptions for the organization
  const {
    data: subscriptionsData,
    loading: subscriptionLoading,
    error: subscriptionError
  } = useServiceItems(
    'subscriptions',
    computed(() => ({ organization: activeOrgId.value })),
    undefined, // no search
    undefined, // no pagination 
    {
      select: (data: any) => data, // Return raw subscription data
      enabled: (filter: any) => Boolean(filter?.organization), // Only fetch if org is available
    }
  );

  // Get the first (and likely only) subscription for the organization
  const subscriptionData = computed(() => {
    const subscriptions = subscriptionsData.value?.data;
    return subscriptions && subscriptions.length > 0 ? subscriptions[0] : null;
  });
  
  /**
   * Check if a module is enabled for the current organization
   * @param moduleName - The module name from routeConfig
   * @returns boolean - true if module is enabled (either core or subscribed)
   */
  const isModuleEnabled = computed(() => {
    return (moduleName: string): boolean => {
      // Get the subscription field for this module
      const subscriptionField = MODULE_SUBSCRIPTION_MAP[moduleName as keyof typeof MODULE_SUBSCRIPTION_MAP];
      
      // If no subscription field is mapped, it's a core module - always enabled
      if (subscriptionField === null || subscriptionField === undefined) {
        return true;
      }
      
      // Check if subscription data is available
      const subscription = subscriptionData.value;
      if (!subscription) {
        return false; // No subscription data available
      }
      
      // Check subscription status - for unpaid status, still allow access during grace period
      // Valid statuses: active, trialing, past_due, unpaid (grace period)
      const validStatuses = ['active', 'trialing', 'past_due', 'unpaid'];
      if (!validStatuses.includes(subscription.status)) {
        return false; // Subscription is not in a valid state
      }
      
      // Check if the specific module is enabled in the subscription
      return Boolean(subscription[subscriptionField]);
    };
  });
  
  /**
   * Check if multiple modules are enabled
   * @param moduleNames - Array of module names
   * @returns boolean - true if ALL modules are enabled
   */
  const areModulesEnabled = computed(() => {
    return (moduleNames: string[]): boolean => {
      return moduleNames.every(moduleName => isModuleEnabled.value(moduleName));
    };
  });
  
  /**
   * Get the subscription status for debugging
   */
  const subscriptionStatus = computed(() => {
    const subscription = subscriptionData.value;
    return {
      hasSubscription: Boolean(subscription),
      status: subscription?.status,
      loading: subscriptionLoading.value,
      error: subscriptionError.value,
      modules: subscription ? Object.keys(MODULE_SUBSCRIPTION_MAP).reduce((acc, module) => {
        const field = MODULE_SUBSCRIPTION_MAP[module as keyof typeof MODULE_SUBSCRIPTION_MAP];
        acc[module] = field ? Boolean(subscription[field]) : true; // Core modules are always true
        return acc;
      }, {} as Record<string, boolean>) : {},
      rawSubscription: subscription, // Include raw subscription data for debugging
    };
  });

  return {
    isModuleEnabled,
    areModulesEnabled,
    subscriptionStatus,
    subscriptionData,
    subscriptionLoading,
    subscriptionError,
  };
}

/**
 * Types for subscription creation
 */
export interface CreateSubscriptionPayload {
  organization?: string;
  package: string;
  stripeCheckoutSuccessURL?: string;
  stripeCheckoutCancelURL?: string;
}

export interface CreateSubscriptionResponse {
  id: string;
  status: string;
  invoice?: string;
  organization: string;
  package: string;
  [key: string]: any;
}

/**
 * Composable to create a new subscription
 */
export function useCreateSubscription() {
  const sdk = useSdk();
  const activeOrganization = useActiveOrganization();

  return useMutation<CreateSubscriptionResponse, Error, CreateSubscriptionPayload>({
    mutationFn: async (data: CreateSubscriptionPayload) => {
      const payload = {
        organization: data.organization || activeOrganization.value?.id,
        package: data.package,
        stripeCheckoutSuccessURL: data.stripeCheckoutSuccessURL,
        stripeCheckoutCancelURL: data.stripeCheckoutCancelURL,
      };

      return sdk.create('subscriptions', payload);
    },
    onSuccess: (data) => {
      toast.success('Subscription created successfully');
    },
    onError: (error) => {
      console.error('Failed to create subscription:', error);
      toast.error('Failed to create subscription');
    },
  });
}

/**
 * Types for invoice checkout
 */
export interface CheckoutInvoicePayload {
  invoiceId: string;
  successUrl: string;
  cancelUrl: string;
  captureMethod?: 'automatic' | 'manual';
}

export interface CheckoutInvoiceResponse {
  id: string;
  url: string;
  expiresAt: string;
}

/**
 * Composable to checkout an invoice (get Stripe checkout URL)
 */
export function useCheckoutInvoice() {
  const sdk = useSdk();

  return useMutation<CheckoutInvoiceResponse, Error, CheckoutInvoicePayload>({
    mutationFn: async ({ invoiceId, successUrl, cancelUrl, captureMethod = 'automatic' }) => {
      const payload = {
        successUrl,
        cancelUrl,
        captureMethod,
      };

      return sdk.create(`billing/invoices/${invoiceId}:checkout`, payload);
    },
    onError: (error) => {
      console.error('Failed to initiate checkout:', error);
      toast.error('Failed to initiate checkout');
    },
  });
}
