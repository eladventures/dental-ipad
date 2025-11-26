<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { inject, computed, ref } from 'vue';
import { Label } from '@lfh/ui/components/ui/label';
import { useActiveFacility } from '#/composables/facility';
import { toFieldConfigOptions } from '#/composables/utils';
import { Button } from '@lfh/ui/components/ui/button';
import { SearchMenu } from '@lfh/ui/components/data/search';
import { useServices } from '#/composables/services';
import { ArrowLeft } from 'lucide-vue-next';

// Define interface for consent form
interface ConsentForm {
  id: string;
  type: string;
  label: string;
  description: string;
  template: string;
  config: {
    disableClinicHeader: boolean;
    disablePatientHeader: boolean;
    disableTemplateNameHeading: boolean;
    enableLoggedInUserFooter: boolean;
  };
  templateOptions: {
    delimiter: {
      start: string;
      end: string;
    };
    itemConfigs: Record<string, any>;
  };
}

// Define interface for service
interface Service {
  id: string;
  name: string;
  consentForms?: ConsentForm[];
  [key: string]: any;
}

// kiosk workspace
const { onNextPage, onPrevPage, qItemData, setQItemDataField } = inject(
  'queue-kiosk-workspace',
  {},
) as any;

// facility details
const { data: facility } = useActiveFacility();

const services = toFieldConfigOptions(
  useServices({
    'queueing.0.queue': {
      $exists: true,
    },
  }),
);

const selectedServices = ref<Service[]>([]);

// Simulates fetching consent forms for selected services
// In a real application, this would be replaced with API calls
const servicesWithConsentForms = computed(() => {
  return selectedServices.value.filter(service => service.consentForms?.length);
});

const proceedToNext = () => {
  // Create properly formatted queue trail items that match PmeRequestStepper format
  setQItemDataField(
    'services',
    selectedServices.value.flatMap(service => {
      // Handle services with multiple queue configurations (like packages)
      if (service.queueing && service.queueing.length > 0) {
        return service.queueing.map((q, index) => {
          const item: any = {
            queue: q.queue, // Full queue object reference
            tags: [q.type || 'consultation'], // Service type identifier for ArrangeQueueTrail
            metadata: {
              service: index === 0 ? service : undefined, // Only attach service to first item
            },
          };

          // For PME packages, check the service type
          if (service.type === 'pe' || service.type === 'pme') {
            item.tags = ['pme'];
          }

          // For packages with consent forms, include serviceToCreate
          if (index === 0 && service.consentForms?.length) {
            item.serviceToCreate = service;
            item.service = service; // Compatibility with ConsentForms component
          }

          // Handle lab tests from templateLab
          if (q.type === 'lab' && q.templateLab?.tests) {
            item.orders = [
              {
                type: 'laboratory',
                tests: q.templateLab.tests,
              }
            ];
          }

          // Handle imaging tests from templateImaging
          if (q.type === 'imaging' && q.templateImaging?.tests) {
            item.orders = [
              {
                type: 'radiology',
                tests: q.templateImaging.tests,
              }
            ];
          }

          return item;
        });
      }

      // Handle single services without queueing configuration
      return [{
        queue: service.queue || service.queueing?.[0]?.queue,
        tags: [service.type || 'consultation'], // Default to consultation if no type
        metadata: {
          service
        },
        // Include serviceToCreate for services with consent forms
        ...(service.consentForms?.length && {
          serviceToCreate: service,
          service
        })
      }];
    })
  );
  onNextPage();
};
</script>

<template>
  <Page>
    <div class="h-full flex justify-center items-center">
      <div class="flex flex-col gap-6 items-center max-w-2xl w-full px-4">
        <div class="w-full text-center mb-2">
          <Label class="text-3xl">Which services do you need today?</Label>
          <p class="text-muted-foreground mt-2">
            Please select all services you would like to receive
          </p>
        </div>

        <!-- <pre>qItemData (relevant is .services): {{ qItemData }}</pre> -->

        <div class="w-full">
          <SearchMenu
            v-model="selectedServices"
            :options="services"
            multiple
            clearable
            return-object
            option-label="name"
            option-value="id"
            placeholder="Select services..."
            class="w-full"
          >
          </SearchMenu>

          <!-- Consent Forms Preview -->
          <div v-if="servicesWithConsentForms.length > 0" class="mt-6 w-full">
            <Label class="text-lg">Consent Forms Preview</Label>
            <div class="space-y-4 mt-2">
              <div
                v-for="service in servicesWithConsentForms"
                :key="service.id"
                class="border rounded-md p-4 bg-slate-50 dark:bg-slate-900"
              >
                <h3 class="font-medium text-md mb-2 flex items-center">
                  <span class="mr-2">{{ service.name }}</span>
                  <span
                    class="text-xs px-2 py-0.5 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100 rounded-full"
                  >
                    {{ service.consentForms?.length || 0 }} form{{
                      service.consentForms?.length !== 1 ? 's' : ''
                    }}
                  </span>
                </h3>
                <div v-if="service.consentForms && service.consentForms.length > 0">
                  <ul class="space-y-2">
                    <li
                      v-for="form in service.consentForms"
                      :key="form.id"
                      class="text-sm border border-slate-200 dark:border-slate-700 rounded-md p-3 bg-white dark:bg-slate-800"
                    >
                      <div class="font-medium text-primary flex items-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          class="h-4 w-4 mr-2 text-primary"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        {{ form.label }}
                      </div>
                      <div class="text-muted-foreground text-xs mt-1 ml-6">
                        {{ form.description }}
                      </div>
                    </li>
                  </ul>
                </div>
                <div v-else class="text-sm text-muted-foreground">No consent forms required</div>
              </div>
            </div>
          </div>
        </div>

        <div class="w-full flex justify-between items-center mt-4">
          <Button size="lg" variant="outline" class="space-x-2" @click="onPrevPage">
            <ArrowLeft :size="16" />
            Back
          </Button>

          <Button size="lg" variant="default" @click="proceedToNext"> Continue </Button>
        </div>
      </div>
    </div>
  </Page>
</template>
