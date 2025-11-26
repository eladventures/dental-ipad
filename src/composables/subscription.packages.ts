import type { MaybeRef } from 'vue';
import { useServiceItems } from '#/composables/query';
import { computed, ref } from 'vue';
import { get } from '@vueuse/core';

/**
 * Types for Subscription Package API
 */
export interface ProductPlan {
  id: string;
  name: string;
  description?: string;
  version?: string;
  amount: number;
  amountSlashed?: number;
  product: {
    id: string;
    name: string;
  };
}

export interface SubscriptionProduct {
  name: string;
  description?: string;
  type: 'consumable';
  key: string;
  keyConsumed: string;
  max: number;
  multiplier: number;
  base: number;
  plan?: ProductPlan;
}

export interface SubscriptionPackagePlan {
  id: string;
  name: string;
  description?: string;
  version?: string;
  amount: number;
  amountSlashed?: number;
  product: {
    id: string;
    name: string;
  };
}

export interface SubscriptionPackageProducts {
  // Metered/consumable resources
  storageMax?: SubscriptionProduct;
  memberSeatsMax?: SubscriptionProduct;
  teleconsultsMax?: SubscriptionProduct;
  smsCreditsMax?: SubscriptionProduct;
  emailCreditsMax?: SubscriptionProduct;
  inventoryVariantsMax?: SubscriptionProduct;

  // Business features
  clinicWebsite?: SubscriptionProduct;
  onlineBooking?: SubscriptionProduct;
  onlinePayments?: SubscriptionProduct;
  dailyCensus?: SubscriptionProduct;
  salesReports?: SubscriptionProduct;
  chatSupport?: SubscriptionProduct;

  // Healthcare modules
  lis?: SubscriptionProduct;
  ris?: SubscriptionProduct;
  pme?: SubscriptionProduct;
  prm?: SubscriptionProduct;
  hris?: SubscriptionProduct;
  dental?: SubscriptionProduct;
  pharmacy?: SubscriptionProduct;
  syncbase?: SubscriptionProduct;
  inventory?: SubscriptionProduct;
  inventoryImportAI?: SubscriptionProduct;
  philhealhEclaims?: SubscriptionProduct;
  philhealthKonsulta?: SubscriptionProduct;
  billingTaxCompliancePH?: SubscriptionProduct;
  billingPOS?: SubscriptionProduct;
}

export interface SubscriptionPackage {
  id: string;
  createdAt: number;
  createdBy: string;
  name: string;
  description?: string;
  tags?: string[];
  currency: 'php' | 'usd';
  planInterval: 'month' | 'year';
  plan: SubscriptionPackagePlan;
  trialDays?: number;
  trialNotRequirePaymentMethod?: boolean;
  trialNotRequirePaymentMethodExceptions?: boolean;
  organizationType?: string;
  organizationTypes?: string[];
  products: SubscriptionPackageProducts;
}

/**
 * Transform raw API response to frontend format
 */
export function fromRawSubscriptionPackage(data: any): SubscriptionPackage {
  // API structure matches our needs, direct passthrough
  return data;
}

/**
 * Helper: Get feature list from package products
 */
export function getPackageFeatures(pkg: SubscriptionPackage): Array<{
  key: string;
  name: string;
  description?: string;
  type: 'metered' | 'feature';
  value?: number;
}> {
  const features: Array<{
    key: string;
    name: string;
    description?: string;
    type: 'metered' | 'feature';
    value?: number;
  }> = [];

  const products = pkg.products;
  if (!products) return features;

  // Metered resources
  const meteredKeys = [
    'storageMax',
    'memberSeatsMax',
    'teleconsultsMax',
    'smsCreditsMax',
    'emailCreditsMax',
    'inventoryVariantsMax',
  ] as const;

  for (const key of meteredKeys) {
    const product = products[key];
    if (product && (product.max > 0 || product.base > 0)) {
      features.push({
        key,
        name: product.name,
        description: product.description,
        type: 'metered',
        value: product.max || product.base,
      });
    }
  }

  // Feature flags
  const featureKeys = [
    'clinicWebsite',
    'onlineBooking',
    'onlinePayments',
    'dailyCensus',
    'salesReports',
    'chatSupport',
    'lis',
    'ris',
    'pme',
    'prm',
    'hris',
    'dental',
    'pharmacy',
    'syncbase',
    'inventory',
    'inventoryImportAI',
    'philhealhEclaims',
    'philhealthKonsulta',
    'billingTaxCompliancePH',
    'billingPOS',
  ] as const;

  for (const key of featureKeys) {
    const product = products[key];
    if (product && (product.max > 0 || product.base > 0)) {
      features.push({
        key,
        name: product.name,
        description: product.description,
        type: 'feature',
      });
    }
  }

  return features;
}

/**
 * Helper: Format price with currency
 */
export function formatPrice(amount: number, currency: 'php' | 'usd'): string {
  const currencySymbol = currency === 'php' ? '₱' : '$';
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${currencySymbol}${formatted}`;
}

/**
 * Helper: Check if package has trial period
 */
export function hasTrialPeriod(pkg: SubscriptionPackage): boolean {
  return Boolean(pkg.trialDays && pkg.trialDays > 0);
}

/**
 * Helper: Check if package has slashed price
 */
export function hasSlashedPrice(pkg: SubscriptionPackage): boolean {
  return Boolean(
    pkg.plan.amountSlashed &&
      pkg.plan.amountSlashed > 0 &&
      pkg.plan.amountSlashed > pkg.plan.amount,
  );
}

/**
 * Mock data for development/testing
 */
export function getMockSubscriptionPackages(): SubscriptionPackage[] {
  return [
    {
      id: 'pkg_starter',
      createdAt: Date.now(),
      createdBy: 'system',
      name: 'Starter',
      description: 'Perfect for small clinics just getting started',
      tags: ['popular'],
      currency: 'php',
      planInterval: 'month',
      plan: {
        id: 'plan_starter',
        name: 'Starter Plan',
        description: 'Monthly starter plan',
        version: '1.0',
        amount: 1999,
        amountSlashed: 2499,
        product: {
          id: 'prod_starter',
          name: 'Starter Product',
        },
      },
      trialDays: 14,
      trialNotRequirePaymentMethod: true,
      organizationType: 'clinic',
      organizationTypes: ['clinic', 'hospital'],
      products: {
        storageMax: {
          name: 'Storage',
          description: '10GB cloud storage',
          type: 'consumable',
          key: 'storageMax',
          keyConsumed: 'storageUsed',
          max: 10000,
          multiplier: 1,
          base: 10000,
        },
        memberSeatsMax: {
          name: 'Team Members',
          description: 'Up to 5 team members',
          type: 'consumable',
          key: 'memberSeatsMax',
          keyConsumed: 'memberSeatsOccupied',
          max: 5,
          multiplier: 1,
          base: 5,
        },
        lis: {
          name: 'Laboratory Information System',
          description: 'Manage lab tests and results',
          type: 'consumable',
          key: 'lis',
          keyConsumed: 'lisUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        ris: {
          name: 'Radiology Information System',
          description: 'Manage imaging and radiology',
          type: 'consumable',
          key: 'ris',
          keyConsumed: 'risUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        pharmacy: {
          name: 'Pharmacy Management',
          description: 'Manage medications and prescriptions',
          type: 'consumable',
          key: 'pharmacy',
          keyConsumed: 'pharmacyUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        onlineBooking: {
          name: 'Online Booking',
          description: 'Patient self-booking system',
          type: 'consumable',
          key: 'onlineBooking',
          keyConsumed: 'onlineBookingUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
      },
    },
    {
      id: 'pkg_professional',
      createdAt: Date.now(),
      createdBy: 'system',
      name: 'Professional',
      description: 'Advanced features for growing practices',
      tags: ['recommended', 'best-value'],
      currency: 'php',
      planInterval: 'month',
      plan: {
        id: 'plan_professional',
        name: 'Professional Plan',
        description: 'Monthly professional plan',
        version: '1.0',
        amount: 3999,
        amountSlashed: 4999,
        product: {
          id: 'prod_professional',
          name: 'Professional Product',
        },
      },
      trialDays: 30,
      trialNotRequirePaymentMethod: true,
      organizationType: 'clinic',
      organizationTypes: ['clinic', 'hospital'],
      products: {
        storageMax: {
          name: 'Storage',
          description: '50GB cloud storage',
          type: 'consumable',
          key: 'storageMax',
          keyConsumed: 'storageUsed',
          max: 50000,
          multiplier: 1,
          base: 50000,
        },
        memberSeatsMax: {
          name: 'Team Members',
          description: 'Up to 20 team members',
          type: 'consumable',
          key: 'memberSeatsMax',
          keyConsumed: 'memberSeatsOccupied',
          max: 20,
          multiplier: 1,
          base: 20,
        },
        smsCreditsMax: {
          name: 'SMS Credits',
          description: '500 SMS per month',
          type: 'consumable',
          key: 'smsCreditsMax',
          keyConsumed: 'smsCreditsConsumed',
          max: 500,
          multiplier: 1,
          base: 500,
        },
        emailCreditsMax: {
          name: 'Email Credits',
          description: '1000 emails per month',
          type: 'consumable',
          key: 'emailCreditsMax',
          keyConsumed: 'emailCreditsConsumed',
          max: 1000,
          multiplier: 1,
          base: 1000,
        },
        lis: {
          name: 'Laboratory Information System',
          type: 'consumable',
          key: 'lis',
          keyConsumed: 'lisUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        ris: {
          name: 'Radiology Information System',
          type: 'consumable',
          key: 'ris',
          keyConsumed: 'risUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        pme: {
          name: 'Pre-Employment Medical Exam',
          type: 'consumable',
          key: 'pme',
          keyConsumed: 'pmeUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        pharmacy: {
          name: 'Pharmacy Management',
          type: 'consumable',
          key: 'pharmacy',
          keyConsumed: 'pharmacyUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        inventory: {
          name: 'Inventory Management',
          type: 'consumable',
          key: 'inventory',
          keyConsumed: 'inventoryUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        onlineBooking: {
          name: 'Online Booking',
          type: 'consumable',
          key: 'onlineBooking',
          keyConsumed: 'onlineBookingUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        onlinePayments: {
          name: 'Online Payments',
          type: 'consumable',
          key: 'onlinePayments',
          keyConsumed: 'onlinePaymentsUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        chatSupport: {
          name: '24/7 Chat Support',
          type: 'consumable',
          key: 'chatSupport',
          keyConsumed: 'chatSupportUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
      },
    },
    {
      id: 'pkg_enterprise',
      createdAt: Date.now(),
      createdBy: 'system',
      name: 'Enterprise',
      description: 'Complete solution for large healthcare facilities',
      tags: ['enterprise'],
      currency: 'php',
      planInterval: 'month',
      plan: {
        id: 'plan_enterprise',
        name: 'Enterprise Plan',
        description: 'Monthly enterprise plan',
        version: '1.0',
        amount: 7999,
        product: {
          id: 'prod_enterprise',
          name: 'Enterprise Product',
        },
      },
      trialDays: 30,
      trialNotRequirePaymentMethod: false,
      organizationType: 'hospital',
      organizationTypes: ['clinic', 'hospital'],
      products: {
        storageMax: {
          name: 'Storage',
          description: 'Unlimited cloud storage',
          type: 'consumable',
          key: 'storageMax',
          keyConsumed: 'storageUsed',
          max: 999999,
          multiplier: 1,
          base: 999999,
        },
        memberSeatsMax: {
          name: 'Team Members',
          description: 'Unlimited team members',
          type: 'consumable',
          key: 'memberSeatsMax',
          keyConsumed: 'memberSeatsOccupied',
          max: 999,
          multiplier: 1,
          base: 999,
        },
        smsCreditsMax: {
          name: 'SMS Credits',
          description: 'Unlimited SMS',
          type: 'consumable',
          key: 'smsCreditsMax',
          keyConsumed: 'smsCreditsConsumed',
          max: 99999,
          multiplier: 1,
          base: 99999,
        },
        emailCreditsMax: {
          name: 'Email Credits',
          description: 'Unlimited emails',
          type: 'consumable',
          key: 'emailCreditsMax',
          keyConsumed: 'emailCreditsConsumed',
          max: 99999,
          multiplier: 1,
          base: 99999,
        },
        lis: {
          name: 'Laboratory Information System',
          type: 'consumable',
          key: 'lis',
          keyConsumed: 'lisUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        ris: {
          name: 'Radiology Information System',
          type: 'consumable',
          key: 'ris',
          keyConsumed: 'risUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        pme: {
          name: 'Pre-Employment Medical Exam',
          type: 'consumable',
          key: 'pme',
          keyConsumed: 'pmeUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        prm: {
          name: 'Patient Relationship Management',
          type: 'consumable',
          key: 'prm',
          keyConsumed: 'prmUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        hris: {
          name: 'HR Information System',
          type: 'consumable',
          key: 'hris',
          keyConsumed: 'hrisUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        dental: {
          name: 'Dental Module',
          type: 'consumable',
          key: 'dental',
          keyConsumed: 'dentalUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        pharmacy: {
          name: 'Pharmacy Management',
          type: 'consumable',
          key: 'pharmacy',
          keyConsumed: 'pharmacyUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        inventory: {
          name: 'Inventory Management',
          type: 'consumable',
          key: 'inventory',
          keyConsumed: 'inventoryUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        inventoryImportAI: {
          name: 'AI Inventory Import',
          type: 'consumable',
          key: 'inventoryImportAI',
          keyConsumed: 'inventoryImportAIUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        philhealhEclaims: {
          name: 'PhilHealth E-Claims',
          type: 'consumable',
          key: 'philhealhEclaims',
          keyConsumed: 'philhealhEclaimsUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        philhealthKonsulta: {
          name: 'PhilHealth Konsulta',
          type: 'consumable',
          key: 'philhealthKonsulta',
          keyConsumed: 'philhealthKonsultaUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        billingTaxCompliancePH: {
          name: 'PH Tax Compliance',
          type: 'consumable',
          key: 'billingTaxCompliancePH',
          keyConsumed: 'billingTaxCompliancePHUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        billingPOS: {
          name: 'Point of Sale',
          type: 'consumable',
          key: 'billingPOS',
          keyConsumed: 'billingPOSUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        onlineBooking: {
          name: 'Online Booking',
          type: 'consumable',
          key: 'onlineBooking',
          keyConsumed: 'onlineBookingUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        onlinePayments: {
          name: 'Online Payments',
          type: 'consumable',
          key: 'onlinePayments',
          keyConsumed: 'onlinePaymentsUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        clinicWebsite: {
          name: 'Clinic Website',
          type: 'consumable',
          key: 'clinicWebsite',
          keyConsumed: 'clinicWebsiteUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
        chatSupport: {
          name: 'Priority Support',
          type: 'consumable',
          key: 'chatSupport',
          keyConsumed: 'chatSupportUsed',
          max: 1,
          multiplier: 1,
          base: 1,
        },
      },
    },
  ];
}

/**
 * Composable to fetch subscription packages
 */
export function useSubscriptionPackages(filter?: MaybeRef<object>, opts?: any) {
  // Option to use mock data
  const useMockData = opts?.useMockData ?? false;

  if (useMockData) {
    const mockPackages = getMockSubscriptionPackages();
    return {
      data: ref({ data: mockPackages, total: mockPackages.length }),
      loading: ref(false),
      error: ref(null),
      handleRefetch: () => {},
    };
  }

  opts = Object.assign(
    {
      select: v => v,
    },
    opts,
  );

  const { select: selectFn } = opts;
  opts.select = data => selectFn(fromRawSubscriptionPackage(data));

  const internalFilter = computed(() => ({
    ...get(filter),
    $sort: { name: 1 }, // Alphabetical order
  }));

  return useServiceItems('subscription/packages', internalFilter, undefined, undefined, opts);
}
