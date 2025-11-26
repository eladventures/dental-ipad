<script setup lang="ts">
import { computed, ref, watchEffect  } from 'vue';
import { useRouter } from 'vue-router';
import { Page } from '@lfh/ui/layouts/page';
import { ServiceForm } from '@lfh/ui/components/service';
import { Button } from '@lfh/ui/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@lfh/ui/components/ui/tabs';
import { Label } from '@lfh/ui/components/ui/label';
import { SearchMenu } from '@lfh/ui/components/data/search';
import { ArrowLeft, Copy } from 'lucide-vue-next';
import { toast } from '@lfh/ui/components/data/toast';
import { toFieldConfigOptions } from '#/composables/utils';
import { useServiceList, useSdk } from '@lfh/sdk/core';
import { useBillingTaxTypeListProps } from '@lfh/sdk/billing';
import { useIcds } from '#/composables/icd';
import { useFormTemplates } from '#/composables/forms';
import { useServices, fromRawService } from '#/composables/services';
import { useSpecialties } from '#/composables/fixtures';
import {
  usePartnerGovernments,
  usePartnerHmos,
  usePartnerCompanies,
} from '#/composables/organizations';
import { useProducts } from '#/composables/inventory';
import { useMembers, useActiveFacilityBranches  } from '#/composables/facility';
import { useQueues } from '#/composables/queueing';
import { useDiagnosticPackageListProps as usePackagesList } from '@lfh/sdk/diagnostics';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { prepareServiceForCopy } from './utils';

const props = defineProps<{
  id?: string;
}>();

const router = useRouter();
const sdk = useSdk();

const isEditMode = computed(() => !!props.id);
const title = computed(() => isEditMode.value ? 'Edit Service' : 'Create New Service');

// Data options
const specialties = toFieldConfigOptions(useSpecialties());
const taxRates = toFieldConfigOptions(useServiceList(useBillingTaxTypeListProps()), {
  select: v => ({ id: v.code, ...v }),
});
const icdCodes = toFieldConfigOptions(useIcds());
const pmeTemplates = toFieldConfigOptions(
  useFormTemplates({
    type: 'ape-report',
  }),
);
const labTemplates = toFieldConfigOptions(
  useServiceList(
    usePackagesList({
      type: 'laboratory',
    }),
  ),
);
const imagingTemplates = toFieldConfigOptions(
  useServiceList(
    usePackagesList({
      type: 'radiology',
    }),
  ),
);
const formTemplates = toFieldConfigOptions(useFormTemplates({ type: 'consent-form' }));

const activeOrganization = useActiveOrganization();

const queues = toFieldConfigOptions(useQueues());
const products = toFieldConfigOptions(useProducts());
const members = toFieldConfigOptions(useMembers());
const governmentContracts = toFieldConfigOptions(usePartnerGovernments());
const hmoContracts = toFieldConfigOptions(usePartnerHmos());
const companyContracts = toFieldConfigOptions(usePartnerCompanies());
const branches = toFieldConfigOptions(useActiveFacilityBranches());

// Service handlers
const { handleCreate, handleUpdate } = useServices(undefined, { enabled: () => false });

// Form state
const formRef = ref();

// Fetch service data
const isLoading = ref(false);
const service = ref<any>(null);

// Tab state
const activeTab = ref('details');

// Copy to branches state
const selectedBranches = ref<any[]>([]);
const isCopying = ref(false);

// Fetch service if in edit mode
watchEffect(async () => {
  if (!isEditMode.value || !props.id) {
    service.value = null;
    return;
  }

  isLoading.value = true;
  try {
    console.log('Fetching service with ID:', props.id);

    const result = await sdk.get('services', {
      id: props.id,
      $expand: [
        'coverages',
        'items',
        'commissions.provider',
        'queueing.queue',
        'queueing.queues',
        'queueing.meta.testPackage',
        'queueing.meta.testPackage.tests',
        'formTemplates',
        'consentForms',
      ].join(','),
    });

    console.log('Raw service result:', result);
    console.log('Raw price field:', result.price);
    
    const transformed = fromRawService(result);
    console.log('Transformed service:', transformed);
    console.log('Transformed price field:', transformed.price);
    
    // Fix price field - extract unitPrice if it's an object
    if (transformed.price && typeof transformed.price === 'object' && 'unitPrice' in transformed.price) {
      transformed.price = transformed.price.unitPrice;
    }
    
    service.value = transformed;
  } catch (error) {
    console.error('Failed to fetch service:', error);
    toast.error('Failed to load service');
  } finally {
    isLoading.value = false;
  }
});

const initialValue = computed(() => {
  if (!service.value) return {};
  return service.value;
});

const handleCopyToBranchesConfirm = async () => {
  if (!service.value) {
    toast.error('No service to copy');
    return;
  }

  if (selectedBranches.value.length === 0) {
    toast.error('Please select at least one branch');
    return;
  }

  // Check if service type supports copying
  // TODO: Re-enable type validation once all service types are tested
  // const supportedTypes = ['clinical-consultation', 'clinical-procedure', 'dental'];
  // if (!supportedTypes.includes(service.value.type)) {
  //   toast.error('This service type does not support copying to branches');
  //   return;
  // }

  isCopying.value = true;
  try {
    // Prepare cleaned data for each branch
    const copyData: any[] = selectedBranches.value.map((branch: any) => {
      const prepared = prepareServiceForCopy(service.value, branch.id);
      console.info('Prepared service data for branch:', branch.name, prepared);
      return prepared;
    });

    // Use SDK directly instead of handleCreate to bypass toRawService transformation
    // The data from prepareServiceForCopy is already in the correct raw format
    await Promise.all(copyData.map(d => (sdk as any).create('services', d)));
    toast.success(`Service copied to ${selectedBranches.value.length} branch(es) successfully`);
    selectedBranches.value = []; // Clear selection after successful copy
  } catch (error: any) {
    console.error('Failed to copy service:', error);
    toast.error(error.message || 'Failed to copy service to branches');
  } finally {
    isCopying.value = false;
  }
};

const handleSubmit = async (data: any) => {
  try {
    if (isEditMode.value && service.value) {
      await handleUpdate(service.value, data);
      toast.success('Service updated successfully');
    } else {
      await handleCreate(data);
      toast.success('Service created successfully');
      router.push('/settings/services');
    }
  } catch (error: any) {
    toast.error(error.message || `Failed to ${isEditMode.value ? 'update' : 'create'} service`);
  }
};

const handleCancel = () => {
  router.push('/settings/services');
};
</script>

<template>
  <Page
    :title="title"
    subtitle="Configure service details, pricing, providers, and templates"
    class="flex h-screen flex-col"
  >
    <template #header-actions>
      <Button variant="outline" @click="handleCancel">
        <ArrowLeft class="mr-2 h-4 w-4" />
        Back to Services
      </Button>
    </template>

    <div class="flex-1 overflow-hidden">
      <div v-if="isLoading" class="flex items-center justify-center h-full">
        <p class="text-muted-foreground">Loading service...</p>
      </div>

      <!-- Create mode: Simple form without tabs -->
      <div v-else-if="!isEditMode" class="h-full overflow-y-auto">
        <ServiceForm
          ref="formRef"
          variant="create"
          :specializations="specialties"
          :tax-rates="taxRates"
          :icd-codes="icdCodes"
          :pme-templates="pmeTemplates"
          :lab-templates="labTemplates"
          :imaging-templates="imagingTemplates"
          :form-templates="formTemplates"
          :products="products"
          :members="members"
          :government-contracts="governmentContracts"
          :hmo-contracts="hmoContracts"
          :company-contracts="companyContracts"
          :queues="queues"
          :initial-value="initialValue"
          :active-organization="activeOrganization"
          container-class="space-y-6 py-6"
          @submit="handleSubmit"
        />
      </div>

      <!-- Edit mode: Tab-based layout -->
      <Tabs v-else v-model="activeTab" class="h-full flex flex-col">
        <TabsList class="mb-6 flex-shrink-0 grid grid-cols-2 lg:w-[400px] mx-auto">
          <TabsTrigger value="details" class="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Service Details
          </TabsTrigger>
          <TabsTrigger value="copy" class="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Copy to Branches
          </TabsTrigger>
        </TabsList>

        <!-- Service Details Tab -->
        <TabsContent value="details" class="flex-1 overflow-y-auto">
          <ServiceForm
            ref="formRef"
            variant="edit"
            :specializations="specialties"
            :tax-rates="taxRates"
            :icd-codes="icdCodes"
            :pme-templates="pmeTemplates"
            :lab-templates="labTemplates"
            :imaging-templates="imagingTemplates"
            :form-templates="formTemplates"
            :products="products"
            :members="members"
            :government-contracts="governmentContracts"
            :hmo-contracts="hmoContracts"
            :company-contracts="companyContracts"
            :queues="queues"
            :initial-value="initialValue"
            :active-organization="activeOrganization"
            container-class="space-y-6 py-6"
            @submit="handleSubmit"
          />
        </TabsContent>

        <!-- Copy to Branches Tab -->
        <TabsContent value="copy" class="flex-1 overflow-hidden">
          <div class="h-full overflow-y-auto">
            <div class="max-w-2xl mx-auto space-y-6 py-6 px-4">
              <!-- Header -->
              <div>
                <h3 class="text-lg font-semibold">Copy Service to Branches</h3>
                <p class="text-sm text-muted-foreground mt-1">
                  Select the branches where you want to copy this service. A new service will be created for each selected branch with the same configuration.
                </p>
              </div>

              <!-- Service Type Notice -->
              <!-- TODO: Re-enable type validation once all service types are tested -->
              <!-- <div
                v-if="service && !['clinical-consultation', 'clinical-procedure', 'dental'].includes(service.type)"
                class="rounded-md bg-yellow-50 p-4 border border-yellow-200"
              >
                <p class="text-sm text-yellow-800">
                  This service type ({{ service.type }}) does not support copying to branches.
                  Only clinical consultations, procedures, and dental services can be copied.
                </p>
              </div> -->

              <!-- Branch Selection -->
              <div class="space-y-2">
                <Label for="branch-select">Select Branches</Label>
                <SearchMenu
                  id="branch-select"
                  v-model="selectedBranches"
                  :options="branches"
                  placeholder="Select branches to copy service..."
                  option-label="name"
                  option-value="id"
                  multiple
                  clearable
                  return-object
                  class="w-full"
                />
                <p class="text-xs text-muted-foreground">
                  {{ selectedBranches.length }} branch(es) selected
                </p>
              </div>

              <!-- Action Button -->
              <div class="flex justify-end pt-4 border-t">
                <Button
                  :disabled="isCopying || selectedBranches.length === 0"
                  size="lg"
                  @click="handleCopyToBranchesConfirm"
                >
                  <Copy class="mr-2 h-4 w-4" />
                  {{ isCopying ? 'Copying...' : `Copy to ${selectedBranches.length || 0} Branch(es)` }}
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  </Page>
</template>
