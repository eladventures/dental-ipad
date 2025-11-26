<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { inject, ref, computed, onMounted } from 'vue';
import { Button } from '@lfh/ui/components/ui/button';
import { FormEditor } from '@lfh/ui/components/data/form';
import { ArrowLeft } from 'lucide-vue-next';
import { toast } from '@lfh/ui/components/data/toast';
const { onPrevPage, onNextPage, qItemData, setQItemDataField } = inject(
  'queue-kiosk-workspace',
  {},
) as any;

// Define the form template type
interface ConsentForm {
  id: string;
  title: string;
  template: string;
  formData: Record<string, unknown>;
  acceptButtonText: string;
  accepted: boolean;
}

// Sample consent forms
const consentForms = ref(
  qItemData.value.services.flatMap((service: any) => {
    // Check if service has consentForms and it's an array
    const forms = service.metadata?.service?.consentForms || [];
    return Array.isArray(forms)
      ? forms.map((form: any) => ({
          service: service.metadata?.service.id,
          ...form,
        }))
      : [];
  }),
);

// Handle case where there are no consent forms
const hasConsentForms = computed(() => consentForms.value.length > 0);

// If no consent forms, automatically go to next page
onMounted(() => {
  console.warn('Consent forms mounted, accessing consentForms to trigger computation');
  console.warn('consentForms on mount (ConsentForms.vue):', hasConsentForms.value);
  if (!hasConsentForms.value) {
    console.warn('No consent forms, automatically going to next page');
    onNextPage();
  }
});

// Current active form index
const activeIndex = ref(0);

// Computed properties for navigation and current form
const currentForm = computed(() => consentForms.value[activeIndex.value] || {});
const formCount = computed(() => consentForms.value.length);
const currentFormNumber = computed(() => activeIndex.value + 1);
const isLastForm = computed(() => activeIndex.value === consentForms.value.length - 1);

// Computed properties for navigation
const canGoBack = computed(() => activeIndex.value > 0);
const canGoForward = computed(() => {
  return activeIndex.value < consentForms.value.length - 1 && currentForm.value.accepted;
});

const allFormsAccepted = computed(() => consentForms.value.every((form: any) => form.accepted));

// Helper for checking if a form is the active one
const isActiveForm = (index: number) => index === activeIndex.value;

// Function to handle accepting a consent form
const acceptConsent = () => {
  // Check if the form has any fields to validate
  const detectedTokens = currentForm.value.template.match(/{{.*?}}/g);
  const hasFormFields = detectedTokens && detectedTokens.length > 0;

  // Only validate form data if the form has fields
  if (
    hasFormFields &&
    (!currentForm.value.formData || Object.keys(currentForm.value.formData).length === 0)
  ) {
    toast.error('Please complete the form before accepting');
    return;
  }

  consentForms.value[activeIndex.value].accepted = true;

  // If not the last form, automatically go to next form
  if (!isLastForm.value) {
    goToNextForm();
  }
};

// Navigation functions
const goToPrevForm = () => {
  if (canGoBack.value) {
    activeIndex.value--;
  }
};

const goToNextForm = () => {
  if (canGoForward.value) {
    activeIndex.value++;
  }
};

// Continue to next page when all forms are accepted
const continueToNextPage = () => {
  if (!allFormsAccepted.value) return;
  const data = consentForms.value.map((cf: any) => ({
    service: cf.service,
    form: cf.id,
    data: cf.formData,
  }));
  setQItemDataField('consents', data);
  onNextPage();
};
</script>

<template>
  <Page>
    <div class="h-full flex justify-center items-start pt-8 md:items-center">
      <div class="flex flex-col w-full md:w-8/12 max-w-3xl">
        <!-- <pre>qItemData (relevant is .consents): {{ qItemData }}</pre> -->

        <!-- Header with progress indicators -->
        <div class="mb-8">
          <h2 class="text-2xl font-bold text-center mb-4">Required Consent Forms</h2>
          <p class="text-center text-gray-600 mb-6">
            Please review and accept each form to continue
          </p>

          <!-- Progress indicators -->
          <div class="flex justify-center items-center gap-2">
            <div v-for="(form, index) in consentForms" :key="form.id" class="flex items-center">
              <div
                class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium"
                :class="{
                  'bg-primary text-white': isActiveForm(index),
                  'bg-green-100 text-green-800': form.accepted,
                  'bg-gray-100 text-gray-600': !form.accepted && !isActiveForm(index),
                }"
              >
                {{ index + 1 }}
              </div>

              <!-- Connector line between indicators -->
              <div
                v-if="index < formCount - 1"
                class="w-12 h-1 mx-1"
                :class="{
                  'bg-green-500': form.accepted,
                  'bg-gray-200': !form.accepted,
                }"
              ></div>
            </div>
          </div>
        </div>

        <!-- Current active form -->
        <div class="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div class="mb-4">
            <h3 class="text-xl font-semibold text-gray-800">
              {{ currentForm.title }}
            </h3>
          </div>

          <!-- Form editor with improved styling -->
          <div class="mb-6 bg-gray-50 p-4 rounded-md border border-gray-100">
            <FormEditor
              v-model="currentForm.formData"
              :template="currentForm.template"
              mode="tabbed"
            />
          </div>

          <!-- Navigation buttons -->
          <div class="flex justify-between items-center mt-6">
            <Button size="lg" variant="outline" class="space-x-2" @click="onPrevPage">
              <ArrowLeft :size="16" />
              Back
            </Button>

            <div class="flex gap-2">
              <Button
                variant="outline"
                :disabled="!canGoBack"
                class="flex items-center gap-1"
                @click="goToPrevForm"
              >
                <span class="i-heroicons-arrow-left text-lg"></span>
                Previous
              </Button>

              <Button
                v-if="!currentForm.accepted || !isLastForm"
                variant="default"
                class="px-6"
                @click="acceptConsent"
              >
                Save and Accept
              </Button>

              <Button v-else class="px-6" @click="continueToNextPage"> Continue </Button>
            </div>
          </div>
        </div>

        <!-- Form progress summary -->
        <div class="mt-6 flex justify-between items-center text-gray-600 text-sm">
          <div>Form {{ currentFormNumber }} of {{ formCount }}</div>
          <div>
            <span
              v-for="(form, index) in consentForms"
              :key="form.id"
              class="inline-flex mx-1 w-3 h-3 rounded-full"
              :class="{
                'bg-green-500': form.accepted,
                'bg-gray-300': !form.accepted,
              }"
            ></span>
          </div>
        </div>
      </div>
    </div>
  </Page>
</template>
