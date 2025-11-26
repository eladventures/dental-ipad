<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@lfh/ui/components/ui/card';
import { Button } from '@lfh/ui/components/ui/button';
import { Badge } from '@lfh/ui/components/ui/badge';
import { Skeleton } from '@lfh/ui/components/ui/skeleton';
import { CreditCard, Check, Zap } from 'lucide-vue-next';
import {
  useSubscriptionPackages,
  formatPrice,
  hasTrialPeriod,
  hasSlashedPrice,
  getPackageFeatures,
  type SubscriptionPackage,
} from '#/composables/subscription.packages';
import { useCreateSubscription, useCheckoutInvoice } from '#/composables/subscription';
import { toast } from '@lfh/ui/components/data/toast';

const route = useRoute();

// Check if returning from Stripe checkout
const paymentStatus = computed(() => route.query.payment as string | undefined);

// Show toast message on return from Stripe
if (paymentStatus.value === 'success') {
  toast.success('Payment successful! Your subscription is now active.');
} else if (paymentStatus.value === 'cancel') {
  toast.info('Payment was cancelled. You can try again or skip this step.');
}

export interface PaymentData {
  packageId?: string;
  subscriptionId?: string;
  skipped?: boolean;
}

const props = defineProps<{
  modelValue?: PaymentData;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: PaymentData];
}>();

// Fetch subscription packages
const { data: packagesData, loading: loadingPackages } = useSubscriptionPackages();
const packages = computed(() => packagesData.value?.data || []);

// Mutations for subscription and checkout
const { mutateAsync: createSubscription, isPending: creatingSubscription } = useCreateSubscription();
const { mutateAsync: checkoutInvoice, isPending: checkingOut } = useCheckoutInvoice();

const isProcessing = computed(() => creatingSubscription.value || checkingOut.value);
const selectedPackageId = ref<string | null>(null);

const isValid = computed(() => {
  // This step is optional, so always valid
  return true;
});

const handleSelectPackage = async (pkg: SubscriptionPackage) => {
  if (isProcessing.value) return;

  try {
    selectedPackageId.value = pkg.id;

    // URLs for Stripe checkout callback (include current step to return to)
    const baseUrl = window.location.origin;
    const currentStep = route.query.step || '3'; // Default to step 3 (Payment step)
    const successUrl = `${baseUrl}/onboarding?step=${currentStep}&payment=success`;
    const cancelUrl = `${baseUrl}/onboarding?step=${currentStep}&payment=cancel`;

    // Step 1: Create subscription
    console.info('Creating subscription with package:', pkg.id);
    const subscription = await createSubscription({
      package: pkg.id,
      stripeCheckoutSuccessURL: successUrl,
      stripeCheckoutCancelURL: cancelUrl,
    });

    console.info('Subscription created:', subscription);

    // Update model value
    emit('update:modelValue', {
      packageId: pkg.id,
      subscriptionId: subscription.id,
    });

    // Step 2: If subscription has invoice, proceed to checkout
    if (subscription.invoice) {
      console.info('Checking out invoice:', subscription.invoice);
      const checkout = await checkoutInvoice({
        invoiceId: subscription.invoice,
        successUrl,
        cancelUrl,
      });

      console.info('Checkout URL:', checkout.url);

      // Step 3: Redirect to Stripe checkout
      window.location.href = checkout.url;
    } else {
      // No invoice - might be a trial or free plan
      toast.success('Subscription activated successfully!');
      // Could emit an event or navigate to next step
    }
  } catch (error) {
    console.error('Payment flow error:', error);
    toast.error('Failed to process payment. Please try again.');
    selectedPackageId.value = null;
  }
};

defineExpose({
  isValid,
  formData: computed(() => props.modelValue || { skipped: !props.modelValue?.packageId }),
});
</script>

<template>
  <Card>
    <CardHeader>
      <div class="flex items-center gap-3">
        <div class="w-12 h-12 rounded-md flex justify-center items-center bg-purple-100 text-purple-600">
          <CreditCard :size="20" />
        </div>
        <div>
          <CardTitle>Choose Your Plan</CardTitle>
          <CardDescription>
            Select a subscription package to get started with DentaLemon
          </CardDescription>
        </div>
      </div>
    </CardHeader>
    <CardContent class="space-y-4">
      <!-- Loading state -->
      <div v-if="loadingPackages" class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div v-for="i in 3" :key="i" class="space-y-4">
          <Skeleton class="h-8 w-32" />
          <Skeleton class="h-4 w-full" />
          <Skeleton class="h-24 w-full" />
          <Skeleton class="h-10 w-full" />
        </div>
      </div>

      <!-- Empty state -->
      <div
        v-else-if="!packages.length"
        class="flex flex-col items-center justify-center text-center space-y-4 py-12"
      >
        <div class="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
          <CreditCard :size="32" class="text-gray-400" />
        </div>
        <div class="space-y-2">
          <h3 class="text-lg font-semibold">No Packages Available</h3>
          <p class="text-muted-foreground max-w-md">
            There are no subscription packages available at this time. Please contact support for assistance.
          </p>
        </div>
      </div>

      <!-- Package cards -->
      <div v-else class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="pkg in packages"
          :key="pkg.id"
          class="relative border rounded-lg p-6 hover:border-primary transition-colors"
          :class="{
            'border-primary shadow-md': selectedPackageId === pkg.id && isProcessing,
            'opacity-50 pointer-events-none': isProcessing && selectedPackageId !== pkg.id,
          }"
        >
          <!-- Trial badge -->
          <div v-if="hasTrialPeriod(pkg)" class="absolute top-4 right-4">
            <Badge variant="secondary" class="gap-1">
              <Zap :size="12" />
              {{ pkg.trialDays }}-day trial
            </Badge>
          </div>

          <!-- Package name -->
          <div class="space-y-2 mb-4">
            <h3 class="text-xl font-bold">{{ pkg.name }}</h3>
            <p v-if="pkg.description" class="text-sm text-muted-foreground">
              {{ pkg.description }}
            </p>
          </div>

          <!-- Pricing -->
          <div class="mb-6">
            <div class="flex items-baseline gap-2">
              <span
                v-if="hasSlashedPrice(pkg)"
                class="text-lg text-muted-foreground line-through"
              >
                {{ formatPrice(pkg.plan.amountSlashed!, pkg.currency) }}
              </span>
              <span class="text-3xl font-bold">
                {{ formatPrice(pkg.plan.amount, pkg.currency) }}
              </span>
              <span class="text-muted-foreground">
                / {{ pkg.planInterval === 'month' ? 'mo' : 'yr' }}
              </span>
            </div>
          </div>

          <!-- Features -->
          <div class="space-y-3 mb-6">
            <h4 class="text-sm font-semibold text-muted-foreground uppercase">
              What's included:
            </h4>
            <ul class="space-y-2">
              <li
                v-for="feature in getPackageFeatures(pkg).slice(0, 6)"
                :key="feature.key"
                class="flex items-start gap-2 text-sm"
              >
                <Check :size="16" class="mt-0.5 text-primary shrink-0" />
                <span>
                  <span class="font-medium">{{ feature.name }}</span>
                  <span v-if="feature.type === 'metered' && feature.value" class="text-muted-foreground">
                    ({{ feature.value }})
                  </span>
                </span>
              </li>
              <li
                v-if="getPackageFeatures(pkg).length > 6"
                class="text-sm text-muted-foreground pl-6"
              >
                +{{ getPackageFeatures(pkg).length - 6 }} more features
              </li>
            </ul>
          </div>

          <!-- Select button -->
          <Button
            class="w-full"
            :disabled="isProcessing"
            :loading="isProcessing && selectedPackageId === pkg.id"
            @click="handleSelectPackage(pkg)"
          >
            <template v-if="isProcessing && selectedPackageId === pkg.id">
              Processing...
            </template>
            <template v-else>
              Select Plan
            </template>
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>
</template>
