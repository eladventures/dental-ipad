<template>
  <div class="create-encounter-page bg-gray-50 min-h-screen">
    <!-- Header -->
    <div class="page-header bg-white border-b border-gray-200 p-6">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <button @click="handleBack" class="back-button p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft :size="24" class="text-gray-700" />
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">New Encounter</h1>
            <p v-if="patient" class="text-sm text-gray-600 mt-1">{{ patient.name }} • ID: {{ patient.patientId }}</p>
          </div>
        </div>
        <button
          @click="handleSave"
          class="save-button h-15 px-8 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold transition-colors"
        >
          Save Encounter
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Loading...</p>
    </div>

    <!-- Content -->
    <div v-else class="encounter-content p-6 max-w-5xl mx-auto space-y-6">
      <!-- Encounter Type Selection -->
      <div class="section bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Encounter Type</h2>
        <div class="grid grid-cols-2 gap-3">
          <button
            v-for="type in encounterTypes"
            :key="type.value"
            @click="formData.type = type.value"
            :class="[
              'encounter-type-btn h-20 rounded-lg border-2 transition-all flex items-center justify-center gap-3',
              formData.type === type.value
                ? 'border-primary bg-primary/10'
                : 'border-gray-200 bg-white hover:border-gray-300'
            ]"
          >
            <component :is="type.icon" :size="24" :class="formData.type === type.value ? 'text-primary' : 'text-gray-600'" />
            <span :class="['font-semibold', formData.type === type.value ? 'text-primary' : 'text-gray-900']">
              {{ type.label }}
            </span>
          </button>
        </div>
      </div>

      <!-- Chief Complaint -->
      <div class="section bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Chief Complaint</h2>
        <textarea
          v-model="formData.chiefComplaint"
          placeholder="Enter patient's chief complaint..."
          class="w-full h-32 px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
        ></textarea>
      </div>

      <!-- Provider Selection -->
      <div class="section bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Provider</h2>
        <select
          v-model="formData.provider"
          class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          <option value="">Select provider...</option>
          <option value="Dr. Cruz">Dr. Cruz</option>
          <option value="Dr. Lim">Dr. Lim</option>
          <option value="Dr. Tan">Dr. Tan</option>
        </select>
      </div>

      <!-- Vital Signs -->
      <div class="section bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Vital Signs</h2>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Blood Pressure (mmHg)</label>
            <div class="flex gap-2">
              <input
                v-model="formData.vitals.systolic"
                type="number"
                placeholder="Systolic"
                class="flex-1 h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <span class="flex items-center text-gray-500">/</span>
              <input
                v-model="formData.vitals.diastolic"
                type="number"
                placeholder="Diastolic"
                class="flex-1 h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Heart Rate (bpm)</label>
            <input
              v-model="formData.vitals.heartRate"
              type="number"
              placeholder="e.g., 72"
              class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Temperature (°C)</label>
            <input
              v-model="formData.vitals.temperature"
              type="number"
              step="0.1"
              placeholder="e.g., 36.8"
              class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Weight (kg)</label>
            <input
              v-model="formData.vitals.weight"
              type="number"
              step="0.1"
              placeholder="e.g., 70.5"
              class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Height (cm)</label>
            <input
              v-model="formData.vitals.height"
              type="number"
              placeholder="e.g., 170"
              class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>
      </div>

      <!-- SOAP Notes -->
      <div class="section bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">SOAP Notes</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Subjective</label>
            <textarea
              v-model="formData.soap.subjective"
              placeholder="Patient's symptoms and complaints..."
              class="w-full h-32 px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
            ></textarea>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Objective</label>
            <textarea
              v-model="formData.soap.objective"
              placeholder="Clinical findings and observations..."
              class="w-full h-32 px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
            ></textarea>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Assessment</label>
            <textarea
              v-model="formData.soap.assessment"
              placeholder="Diagnosis and clinical impression..."
              class="w-full h-32 px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
            ></textarea>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Plan</label>
            <textarea
              v-model="formData.soap.plan"
              placeholder="Treatment plan and follow-up..."
              class="w-full h-32 px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Procedures Performed -->
      <div class="section bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Procedures Performed</h2>
        <div class="space-y-3">
          <div v-if="formData.procedures.length === 0" class="text-center py-8 text-gray-500">
            <p>No procedures added yet</p>
          </div>
          <div v-for="(procedure, index) in formData.procedures" :key="index" class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div class="flex-1">
              <p class="font-semibold text-gray-900">{{ procedure.name }}</p>
              <p v-if="procedure.notes" class="text-sm text-gray-600">{{ procedure.notes }}</p>
            </div>
            <button @click="removeProcedure(index)" class="p-2 text-red-600 hover:bg-red-50 rounded-lg">
              <X :size="20" />
            </button>
          </div>
          <button @click="addProcedure" class="w-full h-touch-md px-4 bg-primary/10 text-primary rounded-lg font-semibold hover:bg-primary/20 transition-colors">
            + Add Procedure
          </button>
        </div>
      </div>

      <!-- Prescriptions -->
      <div class="section bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Prescriptions</h2>
        <div class="space-y-3">
          <div v-if="formData.prescriptions.length === 0" class="text-center py-8 text-gray-500">
            <p>No prescriptions added yet</p>
          </div>
          <div v-for="(rx, index) in formData.prescriptions" :key="index" class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div class="flex-1">
              <p class="font-semibold text-gray-900">{{ rx.medicine }}</p>
              <p class="text-sm text-gray-600">{{ rx.dosage }} • {{ rx.frequency }} • {{ rx.duration }}</p>
            </div>
            <button @click="removePrescription(index)" class="p-2 text-red-600 hover:bg-red-50 rounded-lg">
              <X :size="20" />
            </button>
          </div>
          <button @click="addPrescription" class="w-full h-touch-md px-4 bg-primary/10 text-primary rounded-lg font-semibold hover:bg-primary/20 transition-colors">
            + Add Prescription
          </button>
        </div>
      </div>

      <!-- Lab Orders -->
      <div class="section bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Lab Orders</h2>
        <div class="space-y-3">
          <div v-if="formData.labOrders.length === 0" class="text-center py-8 text-gray-500">
            <p>No lab tests ordered yet</p>
          </div>
          <div v-for="(lab, index) in formData.labOrders" :key="index" class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div class="flex-1">
              <p class="font-semibold text-gray-900">{{ lab.test }}</p>
              <p v-if="lab.instructions" class="text-sm text-gray-600">{{ lab.instructions }}</p>
            </div>
            <button @click="removeLabOrder(index)" class="p-2 text-red-600 hover:bg-red-50 rounded-lg">
              <X :size="20" />
            </button>
          </div>
          <button @click="addLabOrder" class="w-full h-touch-md px-4 bg-primary/10 text-primary rounded-lg font-semibold hover:bg-primary/20 transition-colors">
            + Order Lab Test
          </button>
        </div>
      </div>
    </div>

    <!-- Bottom Sheet Modals -->
    <AddProcedureSheet
      v-model:show="showProcedureSheet"
      @add="handleAddProcedure"
    />
    <AddPrescriptionSheet
      v-model:show="showPrescriptionSheet"
      @add="handleAddPrescription"
    />
    <AddLabOrderSheet
      v-model:show="showLabSheet"
      @add="handleAddLabOrder"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowLeft, Stethoscope, AlertCircle, CalendarCheck, UserPlus, X } from 'lucide-vue-next';
import AddProcedureSheet from '#/components/encounters/AddProcedureSheet.vue';
import AddPrescriptionSheet from '#/components/encounters/AddPrescriptionSheet.vue';
import AddLabOrderSheet from '#/components/encounters/AddLabOrderSheet.vue';

const router = useRouter();
const route = useRoute();

interface Patient {
  _id: string;
  name: string;
  patientId: string;
}

const loading = ref(true);
const patient = ref<Patient | null>(null);

// Sheet visibility states
const showProcedureSheet = ref(false);
const showPrescriptionSheet = ref(false);
const showLabSheet = ref(false);

const encounterTypes = [
  { value: 'Outpatient', label: 'Outpatient', icon: Stethoscope },
  { value: 'Emergency', label: 'Emergency', icon: AlertCircle },
  { value: 'Follow-up', label: 'Follow-up', icon: CalendarCheck },
  { value: 'New Patient', label: 'New Patient', icon: UserPlus }
];

const formData = ref({
  type: 'Outpatient',
  chiefComplaint: '',
  provider: '',
  vitals: {
    systolic: null,
    diastolic: null,
    heartRate: null,
    temperature: null,
    weight: null,
    height: null
  },
  soap: {
    subjective: '',
    objective: '',
    assessment: '',
    plan: ''
  },
  procedures: [] as Array<{ name: string; notes?: string }>,
  prescriptions: [] as Array<{ medicine: string; dosage: string; frequency: string; duration: string }>,
  labOrders: [] as Array<{ test: string; instructions?: string }>
});

async function fetchPatient() {
  loading.value = true;
  try {
    const patientId = route.query.patientId as string;
    if (!patientId) {
      router.push('/patients');
      return;
    }

    // TODO: Replace with actual API call
    // patient.value = await sdk.service('patients').get(patientId);
    await new Promise(resolve => setTimeout(resolve, 500));
    patient.value = {
      _id: patientId,
      name: 'Maria Santos',
      patientId: 'PT-2024-001'
    };
  } catch (error) {
    console.error('Failed to fetch patient:', error);
    router.push('/patients');
  } finally {
    loading.value = false;
  }
}

function handleBack() {
  router.back();
}

async function handleSave() {
  try {
    // TODO: Replace with actual API call
    // const encounter = await sdk.service('encounters').create({
    //   patientId: patient.value?._id,
    //   type: formData.value.type,
    //   chiefComplaint: formData.value.chiefComplaint,
    //   provider: formData.value.provider,
    //   vitals: formData.value.vitals,
    //   soap: formData.value.soap,
    //   procedures: formData.value.procedures,
    //   prescriptions: formData.value.prescriptions,
    //   labOrders: formData.value.labOrders
    // });

    console.log('Encounter saved:', formData.value);
    router.push(`/patients/${patient.value?._id}`);
  } catch (error) {
    console.error('Failed to save encounter:', error);
  }
}

// Procedures
function addProcedure() {
  showProcedureSheet.value = true;
}

function handleAddProcedure(procedure: { name: string; notes?: string }) {
  formData.value.procedures.push(procedure);
}

function removeProcedure(index: number) {
  formData.value.procedures.splice(index, 1);
}

// Prescriptions
function addPrescription() {
  showPrescriptionSheet.value = true;
}

function handleAddPrescription(prescription: { medicine: string; dosage: string; frequency: string; duration: string }) {
  formData.value.prescriptions.push(prescription);
}

function removePrescription(index: number) {
  formData.value.prescriptions.splice(index, 1);
}

// Lab Orders
function addLabOrder() {
  showLabSheet.value = true;
}

function handleAddLabOrder(labOrder: { test: string; instructions?: string }) {
  formData.value.labOrders.push(labOrder);
}

function removeLabOrder(index: number) {
  formData.value.labOrders.splice(index, 1);
}

onMounted(() => {
  fetchPatient();
});
</script>

<style scoped>
.encounter-type-btn {
  min-height: 80px;
}
</style>
