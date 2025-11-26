<script setup lang="ts">
import { ArrowLeft, Check } from 'lucide-vue-next';
import { Button } from '@lfh/ui/components/ui/button';
import { Alert, AlertDescription } from '@lfh/ui/components/ui/alert';
import { inject, ref, computed, watch } from 'vue';
import { Label } from '@lfh/ui/components/ui/label';
import { Page } from '@lfh/ui/layouts/page';
import { PatientProfileForm } from '@lfh/ui/components/emr/patient/profile';
import { toast } from '@lfh/ui/components/data/toast';
import { useKioskNewPatientFields } from '#/composables/registration';
import { usePatients } from '#/composables/emr';

defineProps<{
  patientType?: 'new' | 'returning';
}>();

const { data: newPatientFields } = useKioskNewPatientFields();

const { onPrevPage, onNextPage, setQItemDataField } = inject(
  'queue-kiosk-workspace',
  {},
) as any;

const formRef = ref();
const formType = ref<'patient' | 'member'>('patient');

const { data: patientsRaw, search: memberId } = usePatients();
const patients = computed(() => (!memberId.value ? [] : patientsRaw.value.data));

const memberMatchingPatients = computed(() => {
  if (formType.value !== 'member' || !memberId.value?.trim()) {
    return [];
  }

  return patients.value?.filter(p =>
    p.insurances?.some(i => i.number === memberId.value.trim())
  ) || [];
});

watch(memberMatchingPatients, async newVal => {
  if (!newVal) return;
  console.log('newVal', newVal);
});

const onDone = async (pxdata?: any) => {
  try {
    if (formType.value === 'member') {
      if (!memberId.value) {
        toast.error('Please enter your Member ID');
        return;
      }
      if (memberSearchStatus.value !== 'found') {
        toast.error('Please enter a valid Member ID');
        return;
      }
    }

    const subject = formType.value === 'patient' ? pxdata : memberMatchingPatients.value[0];
    setQItemDataField('subject', subject);
    onNextPage();
  } catch (error) {
    console.error('Failed to enqueue item', error);
    toast.error(error as string);
  }
};

const appliedFields = computed(() => newPatientFields.value);
const limitFields = computed(() =>
  [
    'avatar',
    'name',
    'contact',
    'bloodType',
    'dateOfBirth',
    'oscaId',
    'pwdId',
    'sex',
    'address',
  ].filter(Boolean),
);
const hideFields = computed(() =>
  [
    appliedFields.value?.first_name?.enabled === false && 'name.firstName',
    appliedFields.value?.last_name?.enabled === false && 'name.lastName',
    appliedFields.value?.middle_name?.enabled === false && 'name.middleName',
    appliedFields.value?.suffix?.enabled === false && 'name.suffix',
    appliedFields.value?.email?.enabled === false && 'contact.email',
    appliedFields.value?.mobile_num?.enabled === false && 'contact.phone',
    appliedFields.value?.blood_type?.enabled === false && 'bloodType',
    appliedFields.value?.date_of_birth?.enabled === false && 'dateOfBirth',
    appliedFields.value?.osca_id?.enabled === false && 'oscaId',
    appliedFields.value?.pwd_id?.enabled === false && 'pwdId',
    appliedFields.value?.add_line_1?.enabled === false && 'address.street1',
    appliedFields.value?.add_line_2?.enabled === false && 'address.street2',
    appliedFields.value?.add_village?.enabled === false && 'address.village',
    appliedFields.value?.add_city?.enabled === false && 'address.city',
    appliedFields.value?.add_province?.enabled === false && 'address.province',
    appliedFields.value?.add_state?.enabled === false && 'address.state',
    appliedFields.value?.add_country?.enabled === false && 'address.country',
    appliedFields.value?.add_postal_code?.enabled === false && 'address.postalCode',
  ].filter(Boolean),
);
const requiredFields = computed(() =>
  [
    appliedFields.value?.first_name?.required === true && 'name.firstName',
    appliedFields.value?.last_name?.required === true && 'name.lastName',
    appliedFields.value?.middle_name?.required === true && 'name.middleName',
    appliedFields.value?.suffix?.required === true && 'name.suffix',
    appliedFields.value?.email?.required === true && 'contact.email',
    appliedFields.value?.mobile_num?.required === true && 'contact.phone',
    appliedFields.value?.blood_type?.required === true && 'bloodType',
    appliedFields.value?.date_of_birth?.required === true && 'dateOfBirth',
    appliedFields.value?.osca_id?.required === true && 'oscaId',
    appliedFields.value?.pwd_id?.required === true && 'pwdId',
    appliedFields.value?.add_line_1?.required === true && 'address.street1',
    appliedFields.value?.add_line_2?.required === true && 'address.street2',
    appliedFields.value?.add_village?.required === true && 'address.village',
    appliedFields.value?.add_city?.required === true && 'address.city',
    appliedFields.value?.add_province?.required === true && 'address.province',
    appliedFields.value?.add_state?.required === true && 'address.state',
    appliedFields.value?.add_country?.required === true && 'address.country',
    appliedFields.value?.add_postal_code?.required === true && 'address.postalCode',
  ].filter(Boolean),
);

const memberSearchStatus = computed(() => {
  if (formType.value !== 'member' || !memberId.value?.trim()) {
    return null;
  }

  const matchCount = memberMatchingPatients.value?.length || 0;
  if (matchCount === 1) return 'found';
  if (matchCount === 0) return 'not-found';
  return 'multiple';
});
</script>

<template>
  <Page>
    <div class="h-full flex justify-center items-start md:items-center">
      <div class="flex items-center w-full md:w-8/12">
        <!-- <pre>qItemData (relevant is .subject): {{ qItemData }}</pre> -->

        <div class="flex flex-col gap-6 w-full">
          <div class="w-full">
            <Label class="text-3xl">Your Information</Label>

            <!-- Form Type Selector -->
            <div class="mt-4 flex gap-4 border rounded-lg p-1">
              <button
                class="flex-1 py-2 rounded-md font-medium transition-all"
                :class="formType === 'patient' ? 'bg-gray-200 font-bold' : 'hover:bg-gray-100'"
                @click="formType = 'patient'"
              >
                Patient Information
              </button>
              <button
                class="flex-1 py-2 rounded-md font-medium transition-all"
                :class="formType === 'member' ? 'bg-gray-200 font-bold' : 'hover:bg-gray-100'"
                @click="formType = 'member'"
              >
                Member ID
              </button>
            </div>
          </div>

          <!-- Patient Profile Form -->
          <PatientProfileForm
            v-if="formType === 'patient'"
            ref="formRef"
            hide-actions
            :limit-fields="limitFields"
            :hide-fields="hideFields"
            :required-fields="requiredFields"
            @submit="onDone"
          />

          <!-- Member ID Form -->
          <div v-else class="space-y-6">
            <div class="space-y-2">
              <Label for="memberId">Member ID</Label>
              <div class="flex gap-2">
                <input
                  id="memberId"
                  v-model="memberId"
                  type="text"
                  class="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300"
                  placeholder="Enter your member ID"
                />
              </div>

              <!-- Member Search Result -->
              <Alert v-if="memberSearchStatus === 'found'" class="mt-2 border-green-200 bg-green-50 text-green-800">
                <CheckCircle :size="18" />
                <AlertDescription>Member ID is valid!</AlertDescription>
              </Alert>

              <Alert v-if="memberSearchStatus === 'not-found'" variant="destructive" class="mt-2">
                <XCircle :size="18" />
                <AlertDescription>No member found. Please visit the registration counter for assistance.</AlertDescription>
              </Alert>

              <Alert v-if="memberSearchStatus === 'multiple'" variant="destructive" class="mt-2">
                <XCircle :size="18" />
                <AlertDescription>Multiple members found. Please visit the registration counter for conflict resolution.</AlertDescription>
              </Alert>
            </div>
          </div>

          <div class="w-full justify-between flex items-center">
            <Button size="lg" variant="outline" class="space-x-2" @click="onPrevPage">
              <ArrowLeft :size="16" />
              Back
            </Button>
            <Button
              size="lg"
              class="space-x-2"
              :disabled="formType === 'member' && memberSearchStatus !== 'found'"
              @click="formType === 'patient' ? formRef?.submit() : onDone()"
            >
              Done
              <Check :size="16" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  </Page>
</template>
