<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useSdk } from '@lfh/sdk/core';
import { useCurrentUser } from '@lfh/sdk/auth';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { pickBy } from 'lodash-es';
import { Button } from '@lfh/ui/components/ui/button';
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@lfh/ui/components/ui/stepper';
import { Building2, User, BriefcaseMedical, CreditCard, Check, LogOut } from 'lucide-vue-next';
import { toast } from '@lfh/ui/components/data/toast';
import ClinicInfo from './ClinicInfo.vue';
import ProfileInfo from './ProfileInfo.vue';
import ProfessionalInfo from './ProfessionalInfo.vue';
import Payment from './Payment.vue';
import type { ClinicInfoData, ProfileInfoData, ProfessionalInfoData } from './types';
import { useOnboarding, ONBOARDING_STEPS } from '#/composables/onboarding';

const router = useRouter();
const route = useRoute();
const sdk = useSdk();
const currentUser = useCurrentUser();
const activeOrg = useActiveOrganization();
const {
  currentStep: savedStep,
  isOnboardingComplete,
  saveStepProgress,
  completeOnboarding,
  getStepData,
} = useOnboarding();

// Define steps with icons
const steps = [
  {
    id: 'profileInfo',
    label: 'Profile Info',
    description: 'Your personal details',
    icon: User,
    required: true,
  },
  {
    id: 'professionalInfo',
    label: 'Professional',
    description: 'Professional credentials',
    icon: BriefcaseMedical,
    required: false,
  },
  {
    id: 'clinicInfo',
    label: 'Clinic Info',
    description: 'Basic clinic information',
    icon: Building2,
    required: true,
  },
  {
    id: 'payment',
    label: 'Payment',
    description: 'Payment setup',
    icon: CreditCard,
    required: false,
  },
];

// Active step state (load from route query, saved progress, or start at 0)
const routeStep = route.query.step ? parseInt(route.query.step as string) : null;
const activeStep = ref(routeStep !== null ? routeStep : savedStep.value);

// Watch activeStep and update route query
watch(activeStep, (newStep) => {
  // Update route query to reflect current step
  router.replace({
    query: {
      ...route.query,
      step: newStep.toString(),
    },
  });
});

// Form data for each step
const profileInfoData = ref<ProfileInfoData>(getStepData('profileInfo') || {});
const professionalInfoData = ref<ProfessionalInfoData>(getStepData('professionalInfo') || {});
const clinicInfoData = ref<ClinicInfoData>(getStepData('clinicInfo') || {
  name: activeOrg.value?.name || '',
  description: activeOrg.value?.description || '',
  phone: activeOrg.value?.phone || '',
  email: activeOrg.value?.email || '',
  address: activeOrg.value?.address?.street1 || '',
});

// Component refs
const profileInfoRef = ref<InstanceType<typeof ProfileInfo>>();
const professionalInfoRef = ref<InstanceType<typeof ProfessionalInfo>>();
const clinicInfoRef = ref<InstanceType<typeof ClinicInfo>>();

// Loading state
const loading = ref(false);

// Computed
const isFirstStep = computed(() => activeStep.value === 0);
const isLastStep = computed(() => activeStep.value === steps.length - 1);
const currentStepConfig = computed(() => steps[activeStep.value]);

// Helper function to safely convert date to ISO string
const toISOString = (value: any): string => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'number') return new Date(value).toISOString();
  return '';
};

// Check if current step is valid
const isCurrentStepValid = computed(() => {
  switch (activeStep.value) {
    case 0:
      return profileInfoRef.value?.isValid ?? false;
    case 1:
      return professionalInfoRef.value?.isValid ?? true; // Optional
    case 2:
      return clinicInfoRef.value?.isValid ?? false;
    case 3:
      return true; // Payment is optional
    default:
      return false;
  }
});

// Detect existing organization on mount
const detectExistingOrganization = async () => {
  try {
    const currentUserData = currentUser.value;
    if (!currentUserData?.uid) {
      return;
    }

    // Always fetch organization-members to get the latest organization data
    const memberships = await sdk.get('organization-members', {
      uid: currentUserData.uid,
      $limit: 1,
      $populate: {
        organization: {
          service: 'organizations',
          localKey: 'organization',
          foreignKey: 'id',
        },
      },
    });

    // Check if we got organization data (either populated or as ID)
    // sdk.get() returns the object directly, not wrapped in {data: [...]}
    const membershipData = memberships;
    if (!membershipData) {
      return;
    }

    let existingOrg;

    // Check if organization is populated in $populated field first
    if (membershipData.$populated?.organization) {
      // Organization is populated in $populated field
      existingOrg = membershipData.$populated.organization;
    } else if (typeof membershipData.organization === 'object' && membershipData.organization?.id) {
      // Fallback: organization field itself is an object
      existingOrg = membershipData.organization;
    } else if (membershipData.organization) {
      // Organization is just an ID, fetch it
      const organizationId = membershipData.organization;

      const orgData = await sdk.get('organizations', {
        id: organizationId,
        $limit: 1,
      });

      // sdk.get() returns the object directly
      existingOrg = orgData;
    }

    if (!existingOrg) {
      return;
    }

    // Always set the first organization as active
    await sdk.setActiveOrganization(existingOrg);

    // Pre-fill clinic info with organization data
    clinicInfoData.value = {
      name: existingOrg.name || '',
      description: existingOrg.description || '',
      phone: existingOrg.phone || '',
      email: existingOrg.email || '',
      address: existingOrg.address?.street1 || '',
    };
  } catch (error) {
    // Silently fail - user can still enter data manually
  }
};

// Pre-fill profile data from personal-details
const prefillProfileData = async () => {
  try {
    const currentUserData = currentUser.value;
    if (!currentUserData?.uid) {
      return;
    }

    // Fetch personal details for current user
    const personalDetails = await sdk.get('personal-details', {
      id: currentUserData.uid,
      $limit: 1,
    });

    // sdk.get() returns the object directly, not wrapped in {data: [...]}
    const userData = personalDetails;
    if (userData) {
      // Pre-fill profile info
      // Avatar can be in picURL or picDataURI
      const avatarValue = userData.picURL || userData.picDataURI || '';
      profileInfoData.value = {
        firstName: userData.name?.firstName || '',
        lastName: userData.name?.lastName || '',
        middleName: userData.name?.middleName || '',
        email: userData.email || currentUserData.email || '',
        phone: userData.mobileNo || '',
        avatar: avatarValue,
      };

      // Pre-fill professional info
      professionalInfoData.value = {
        licenseNumber: userData.doc_PRCLicenseNo || '',
        // specialty is now an array for multiple selection
        specialty: userData.doc_specialties || [],
        practicingSince: toISOString(userData.doc_practicingSince),
        signature: userData.doc_eSignatureDataURI || '',
      };
    }
  } catch (error) {
    // Silently fail - user can still enter data manually
  }
};

// Initialize on mount
onMounted(async () => {
  await detectExistingOrganization();
  await prefillProfileData();
});

// Handle back navigation
const handleBack = () => {
  if (!isFirstStep.value) {
    activeStep.value--;
  }
};

// Handle sign out
const handleSignOut = () => {
  router.replace({ name: 'signout' });
};

// Handle next navigation
const handleNext = async () => {
  // Trigger validation on current step
  let validationResult;
  switch (activeStep.value) {
    case 0:
      validationResult = await profileInfoRef.value?.validate();
      break;
    case 2:
      validationResult = await clinicInfoRef.value?.validate();
      break;
  }

  // Check if validation passed
  if (validationResult && !validationResult.valid) {
    toast.error('Please fill in all required fields correctly');
    return;
  }

  if (!isCurrentStepValid.value) {
    toast.error('Please fill in all required fields');
    return;
  }

  loading.value = true;
  try {
    // Save current step progress
    const stepConfig = currentStepConfig.value;
    let stepData: any = {};

    switch (activeStep.value) {
      case 0:
        stepData = profileInfoData.value;
        // Save to personal-details service
        if (currentUser.value?.uid) {
          const personalDetailsPayload = pickBy({
            picDataURI: stepData.avatar,
            picURL: stepData.avatar,
            name: pickBy({
              firstName: stepData.firstName,
              lastName: stepData.lastName,
              middleName: stepData.middleName,
            }),
            email: stepData.email,
            mobileNo: stepData.phone,
          });

          // Remove empty name object
          if (personalDetailsPayload.name && !Object.keys(personalDetailsPayload.name).length) {
            delete personalDetailsPayload.name;
          }
          await sdk.patch('personal-details', currentUser.value.uid, personalDetailsPayload);
        }
        // Note: Skip saving progress to metadata until organization is created (step 2)
        break;

      case 1:
        stepData = professionalInfoData.value;
        // Save to personal-details service (professional info)
        if (currentUser.value?.uid) {
          const professionalDetailsPayload = pickBy({
            doc_PRCLicenseNo: stepData.licenseNumber ? String(stepData.licenseNumber) : undefined,
            // specialty is already an array when multiple: true, so don't wrap it again
            doc_specialties: stepData.specialty || undefined,
            doc_eSignatureDataURI: stepData.signature,
            doc_practicingSince: stepData.practicingSince,
          });
          await sdk.patch('personal-details', currentUser.value.uid, professionalDetailsPayload);
        }
        // Note: Skip saving progress to metadata until organization is created (step 2)
        break;

      case 2:
        stepData = clinicInfoData.value;

        // Check if user already has an organization
        let existingOrgId = activeOrg.value?.id;

        if (!existingOrgId && currentUser.value?.uid) {
          // Try to find existing organization via organization-members
          const memberships = await sdk.get('organization-members', {
            uid: currentUser.value.uid,
            $limit: 1,
          });
          // sdk.get() returns the object directly, not wrapped in {data: [...]}
          existingOrgId = memberships?.organization;
        }

        if (existingOrgId) {
          // Update existing organization
          // Use pickBy to remove empty strings and undefined values
          const updatePayload = pickBy({
            name: stepData.name,
            description: stepData.description || undefined,
            phone: stepData.phone || undefined,
            email: stepData.email || undefined,
            address: stepData.address ? { street1: stepData.address } : undefined,
          });

          await sdk.patch('organizations', existingOrgId, updatePayload);

          // Ensure it's set as active
          const updatedOrg = await sdk.get('organizations', { id: existingOrgId, $limit: 1 });
          // sdk.get() returns the object directly
          if (updatedOrg) {
            await sdk.setActiveOrganization(updatedOrg);
          }
        } else {
          // Create new organization (first time user)
          // Use pickBy to remove empty strings and undefined values
          const createPayload = pickBy({
            name: stepData.name,
            superadmin: {
              roles: ['admin'],
            },
            // currentUser.value?.uid
            description: stepData.description || undefined,
            phone: stepData.phone || undefined,
            email: stepData.email || undefined,
            address: stepData.address ? { street1: stepData.address } : undefined,
            type: 'facility',
            types: ['clinic'],
          });

          const newOrg = await sdk.create('organizations', createPayload);

          // Set the newly created organization as active
          // Note: organization-members is created automatically when organization is created
          await sdk.setActiveOrganization(newOrg);
        }

        // Now that organization exists, save all completed steps (0, 1, 2) to metadata
        if (activeOrg.value?.id) {
          try {
            const currentMetadata = (activeOrg.value?.metadata as any) || {};
            const completedSteps = ['profileInfo', 'professionalInfo', 'clinicInfo'];
            const timestamp = new Date().toISOString();

            const onboardingMetadata = {
              currentStep: activeStep.value + 1,
              completedSteps,
              steps: {
                profileInfo: { completedAt: timestamp },
                professionalInfo: { completedAt: timestamp },
                clinicInfo: { completedAt: timestamp },
              },
            };

            const updatedOrg = await sdk.patch('organizations', activeOrg.value.id, {
              metadata: {
                ...currentMetadata,
                onboarding: onboardingMetadata,
              },
            });

            // Update the reactive activeOrg metadata
            if (activeOrg.value) {
              activeOrg.value = {
                ...activeOrg.value,
                metadata: updatedOrg.metadata,
              };
            }
          } catch (error) {
            console.error('[Onboarding] Failed to save progress:', error);
            // Don't throw - allow user to continue even if metadata save fails
          }
        }
        break;

      case 3:
        // Payment step - just mark as complete
        await saveStepProgress(activeStep.value + 1, stepConfig.id);
        break;
    }

    // Move to next step
    if (!isLastStep.value) {
      activeStep.value++;
    }
  } catch (error) {
    console.error('Failed to save step progress:', error);
    toast.error('Failed to save progress. Please try again.');
  } finally {
    loading.value = false;
  }
};

// Handle completion
const handleComplete = async () => {
  loading.value = true;
  try {
    // Save final step
    await saveStepProgress(activeStep.value, currentStepConfig.value.id);

    // Mark onboarding as complete
    // Note: The guard now checks for org existence rather than completedAt,
    // but we still set this metadata for tracking and potential future use
    await completeOnboarding();

    // Small delay to ensure reactive value propagates
    await new Promise(resolve => setTimeout(resolve, 100));

    // Redirect to home or original destination
    const redirect = route.query.redirect as string;
    if (redirect) {
      router.replace(redirect);
    } else {
      router.replace({ name: 'home' });
    }
  } catch (error) {
    toast.error('Failed to complete setup. Please try again.');
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="space-y-4">
    <!-- Progress Header -->
    <div class="text-center">
      <h1 class="text-3xl font-bold tracking-tight">Welcome to <span class="text-primary">DentaLemon</span></h1>
      <p class="text-muted-foreground">
        Let's set up your account in a few quick steps
      </p>
    </div>

    <!-- Stepper -->
    <Stepper v-model="activeStep" class="w-full flex justify-center">
      <template v-for="(step, index) in steps" :key="step.id">
        <StepperItem
          :value="index"
          :step="index"
          :completed="index < activeStep"
          :class="[
            index < activeStep
              ? 'outline-emerald-700 text-emerald-700'
              : index === activeStep
                ? 'outline-primary text-primary'
                : 'outline-zinc-200 text-muted-foreground',
          ]"
        >
          <StepperTrigger disabled>
            <StepperIndicator class="flex items-center justify-center">
              <Check v-if="index < activeStep" class="h-4 w-4" />
              <component :is="step.icon" v-else class="h-4 w-4" />
            </StepperIndicator>
            <div class="text-left">
              <StepperTitle>{{ step.label }}</StepperTitle>
              <StepperDescription>
                {{ step.description }}
                <span v-if="step.required" class="text-destructive">*</span>
              </StepperDescription>
            </div>
          </StepperTrigger>
          <StepperSeparator v-if="index < steps.length - 1" class="h-[2px] w-16" />
        </StepperItem>
      </template>
    </Stepper>

    <!-- Step Content -->
    <div class="min-h-[400px]">
      <div v-show="activeStep === 0">
        <ProfileInfo ref="profileInfoRef" v-model="profileInfoData" />
      </div>
      <div v-show="activeStep === 1">
        <ProfessionalInfo ref="professionalInfoRef" v-model="professionalInfoData" />
      </div>
      <div v-show="activeStep === 2">
        <ClinicInfo ref="clinicInfoRef" v-model="clinicInfoData" />
      </div>
      <div v-show="activeStep === 3">
        <Payment />
      </div>
    </div>

    <!-- Navigation Buttons -->
    <div class="flex justify-between pt-2">
      <div class="flex gap-2">
        <Button variant="outline" :disabled="isFirstStep || loading" @click="handleBack">
          Back
        </Button>
        <Button variant="ghost" @click="handleSignOut">
          <LogOut class="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>

      <Button v-if="!isLastStep" :disabled="!isCurrentStepValid || loading" :loading="loading" @click="handleNext">
        Continue
      </Button>

      <Button v-else :loading="loading" @click="handleComplete">
        Complete Setup
      </Button>
    </div>
  </div>
</template>
