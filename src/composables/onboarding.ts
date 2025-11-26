import { computed } from 'vue';
import { useSdk } from '@lfh/sdk/core';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { toast } from '@lfh/ui/components/data/toast';

export interface OnboardingStepData {
  completedAt?: string;
  [key: string]: any;
}

export interface OnboardingMetadata {
  currentStep: number;
  completedSteps: string[];
  completedAt?: string;
  steps: {
    clinicInfo?: OnboardingStepData;
    profileInfo?: OnboardingStepData;
    professionalInfo?: OnboardingStepData;
    payment?: OnboardingStepData;
  };
}

export const ONBOARDING_STEPS = [
  { id: 'profileInfo', label: 'Profile Info', required: true },
  { id: 'professionalInfo', label: 'Professional Info', required: false },
  { id: 'clinicInfo', label: 'Clinic Info', required: true },
  { id: 'payment', label: 'Payment', required: false },
] as const;

/**
 * Composable for managing onboarding state
 */
export function useOnboarding() {
  const sdk = useSdk();
  const activeOrg = useActiveOrganization();

  const onboardingMetadata = computed<OnboardingMetadata | null>(() => {
    return (activeOrg.value?.metadata as any)?.onboarding || null;
  });

  const isOnboardingComplete = computed(() => {
    // Check if user has organization (more reliable than completedAt metadata)
    // Existing users will have org, new users won't until they complete onboarding
    return !!activeOrg.value?.id;
  });

  const currentStep = computed(() => {
    return onboardingMetadata.value?.currentStep ?? 0;
  });

  const completedSteps = computed(() => {
    return onboardingMetadata.value?.completedSteps || [];
  });

  /**
   * Save progress for a specific step
   * Note: Only stores completion timestamp, not actual form data (for PII security)
   */
  const saveStepProgress = async (stepIndex: number, stepId: string) => {
    if (!activeOrg.value?.id) {
      throw new Error('No active organization');
    }

    try {
      const currentMetadata = (activeOrg.value.metadata as any) || {};
      const currentOnboarding: OnboardingMetadata = currentMetadata.onboarding || {
        currentStep: 0,
        completedSteps: [],
        steps: {},
      };

      // Update step data
      // Note: We only store completion timestamp, NOT the actual form data (PII security)
      const updatedOnboarding: OnboardingMetadata = {
        ...currentOnboarding,
        currentStep: stepIndex,
        completedSteps: Array.from(
          new Set([...currentOnboarding.completedSteps, stepId]),
        ),
        steps: {
          ...currentOnboarding.steps,
          [stepId]: {
            completedAt: new Date().toISOString(),
          },
        },
      };

      const updatedOrg = await sdk.patch('organizations', activeOrg.value.id, {
        metadata: {
          ...currentMetadata,
          onboarding: updatedOnboarding,
        },
      });

      // Update the reactive activeOrg metadata to prevent loss on next save
      // (setActiveOrganization doesn't include metadata in its select)
      if (activeOrg.value) {
        activeOrg.value = {
          ...activeOrg.value,
          metadata: updatedOrg.metadata,
        };
      }
    } catch (error) {
      console.error('[Onboarding] Failed to save progress:', error);
      toast.error('Failed to save progress. Please try again.');
      throw error;
    }
  };

  /**
   * Mark onboarding as complete
   */
  const completeOnboarding = async () => {
    if (!activeOrg.value?.id) {
      throw new Error('No active organization');
    }

    try {
      const currentMetadata = (activeOrg.value.metadata as any) || {};
      const currentOnboarding: OnboardingMetadata = currentMetadata.onboarding || {
        currentStep: 0,
        completedSteps: [],
        steps: {},
      };

      const completedAt = new Date().toISOString();

      const updatedOrg = await sdk.patch('organizations', activeOrg.value.id, {
        metadata: {
          ...currentMetadata,
          onboarding: {
            ...currentOnboarding,
            completedAt,
          },
        },
      });

      // Update the active organization with metadata
      // We need to call setActiveOrganization to ensure membership is valid,
      // but then manually add the metadata since SDK doesn't include it
      await sdk.setActiveOrganization(updatedOrg);

      // Force update the reactive ref with metadata by replacing the entire value
      // This ensures the change propagates to all consumers (like the route guard)
      activeOrg.value = {
        ...activeOrg.value,
        metadata: updatedOrg.metadata,
      };

      toast.success('Welcome to DentaLemon! Your setup is complete.');
    } catch (error) {
      console.error('[Onboarding] Failed to complete onboarding:', error);
      toast.error('Failed to complete onboarding. Please try again.');
      throw error;
    }
  };

  /**
   * Get data for a specific step
   */
  const getStepData = (stepId: string) => {
    return onboardingMetadata.value?.steps?.[stepId] || null;
  };

  /**
   * Check if a specific step is completed
   */
  const isStepCompleted = (stepId: string) => {
    return completedSteps.value.includes(stepId);
  };

  return {
    onboardingMetadata,
    isOnboardingComplete,
    currentStep,
    completedSteps,
    saveStepProgress,
    completeOnboarding,
    getStepData,
    isStepCompleted,
  };
}
