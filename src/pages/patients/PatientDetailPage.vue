<template>
  <div class="patient-detail-page h-full flex flex-col bg-gray-50">
    <!-- Loading State -->
    <div v-if="loading" class="loading-state flex-1 flex flex-col items-center justify-center">
      <Loader2 :size="48" class="animate-spin text-primary" />
      <p class="text-sm text-gray-500 mt-4">Loading patient...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="!patient" class="error-state flex-1 flex flex-col items-center justify-center">
      <AlertCircle :size="48" class="text-red-400" />
      <p class="text-red-600 font-medium mt-4">Failed to load patient</p>
      <button
        class="mt-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-sm"
        @click="$router.back()"
      >
        Go Back
      </button>
    </div>

    <!-- Patient Content -->
    <template v-else>
      <!-- Patient Header -->
      <div class="patient-header bg-white border-b border-gray-200 px-6 py-4">
        <div class="flex items-center justify-between">
          <!-- Left: Back + Photo + Demographics -->
          <div class="flex items-center gap-4">
            <!-- Back Button -->
            <button
              class="back-btn w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
              @click="$router.back()"
            >
              <ChevronLeft class="w-5 h-5 text-gray-600" />
            </button>

            <!-- Patient Photo -->
            <div class="avatar w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
              {{ patientInitials }}
            </div>

            <!-- Demographics -->
            <div class="patient-info">
              <h1 class="text-xl font-bold text-gray-900">{{ patient.name?.full || 'Unknown Patient' }}</h1>
              <div class="flex items-center gap-4 mt-1 text-sm text-gray-600">
                <span>ID: {{ patient.patientId }}</span>
                <span>•</span>
                <span>{{ patientAge }}yo</span>
                <span>•</span>
                <span>{{ patient.sex === 'female' ? 'Female' : 'Male' }}</span>
                <span v-if="patient.bloodType">•</span>
                <span v-if="patient.bloodType" class="text-red-600 font-medium">{{ patient.bloodType }}</span>
              </div>
              <div class="flex items-center gap-2 mt-1 text-sm text-gray-500">
                <Phone class="w-3.5 h-3.5" />
                <span>{{ patient.phone || patient.contact?.phone || 'No phone' }}</span>
              </div>
            </div>
          </div>

          <!-- Right: Action Buttons -->
          <div class="action-buttons flex items-center gap-3">
            <button
              class="new-encounter-btn h-12 px-5 bg-primary hover:bg-primary-dark text-white rounded-xl flex items-center gap-2 font-medium transition-colors"
              @click="navigateToNewEncounter"
            >
              <PlusCircle class="w-5 h-5" />
              <span>New Encounter</span>
            </button>
            <button
              class="edit-btn h-12 px-5 border border-gray-300 rounded-xl flex items-center gap-2 hover:bg-gray-50 transition-colors"
              @click="navigateToEdit"
            >
              <Pencil class="w-5 h-5 text-gray-600" />
              <span class="text-gray-700 font-medium">Edit</span>
            </button>
          </div>
        </div>

        <!-- Allergies Banner (if any) -->
        <div
          v-if="patient.allergies && patient.allergies.length > 0"
          class="allergies-banner mt-4 flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg"
        >
          <AlertTriangle class="w-5 h-5 text-red-600 flex-shrink-0" />
          <span class="text-red-800 font-medium">Allergies:</span>
          <span class="text-red-700">
            {{ patient.allergies.map((a: any) => a.name).join(', ') }}
          </span>
        </div>
      </div>

      <!-- Main Content: Horizontal Tabs Layout -->
      <div class="main-content flex-1 flex flex-col overflow-hidden">
        <!-- Horizontal Tab Bar -->
        <div class="tabs-header bg-white border-b border-gray-200 px-4 py-3">
          <div class="tabs-list flex gap-1 overflow-x-auto scrollbar-hide">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              :class="[
                'ipad-tab-trigger',
                activeFolder === tab.id ? 'active' : ''
              ]"
              @click="handleTabSelect(tab.id)"
            >
              <component :is="tab.icon" class="w-4 h-4 flex-shrink-0" />
              <span class="truncate">{{ tab.label }}</span>
              <span
                v-if="tab.count !== undefined && tab.count > 0"
                class="tab-badge"
              >
                {{ tab.count }}
              </span>
            </button>
          </div>
        </div>

        <!-- Tab Content Area -->
        <div class="content-area flex-1 overflow-y-auto p-6">
          <!-- Patient Info Tab -->
          <div v-if="activeFolder === 'info'" class="tab-content">
            <PatientInfoPanel :patient="patient" />
          </div>

          <!-- Encounters Tab -->
          <div v-else-if="activeFolder === 'encounters'" class="tab-content">
            <EncountersList
              :encounters="patientEncounters"
              :loading="loadingEncounters"
              @select="handleEncounterSelect"
              @new="navigateToNewEncounter"
            />
          </div>

          <!-- Prescriptions Tab -->
          <div v-else-if="activeFolder === 'prescriptions'" class="tab-content">
            <PrescriptionsList
              :prescriptions="patientPrescriptions"
              :loading="loadingPrescriptions"
              @select="handlePrescriptionSelect"
            />
          </div>

          <!-- Dental Chart Tab -->
          <div v-else-if="activeFolder === 'dental-chart'" class="tab-content">
            <DentalChartPanel
              :patient-id="patientId"
              :dental-notes="dentalNotes"
              :loading="loadingDentalNotes"
            />
          </div>

          <!-- Treatment Plans Tab -->
          <div v-else-if="activeFolder === 'treatment-plans'" class="tab-content">
            <TreatmentPlansList
              :treatment-plans="treatmentPlans"
              :loading="loadingTreatmentPlans"
              @select="handleTreatmentPlanSelect"
              @create="handleCreateTreatmentPlan"
            />
          </div>

          <!-- Billing Tab -->
          <div v-else-if="activeFolder === 'billing'" class="tab-content">
            <BillingPanel
              :patient="patient"
              :invoices="patientInvoices"
              :loading="loadingInvoices"
              @select-invoice="handleInvoiceSelect"
            />
          </div>
        </div>
      </div>

      <!-- Treatment Plan Sheets -->
      <TreatmentPlanDetailSheet
        v-model:open="showTreatmentPlanDetail"
        :plan="selectedTreatmentPlan"
        @add-procedure="showAddProcedureSheet = true"
        @edit-plan="handleEditTreatmentPlan"
        @delete-plan="handleDeleteTreatmentPlan"
        @update-item-status="handleUpdateItemStatus"
        @remove-item="handleRemoveItem"
      />

      <TreatmentPlanFormSheet
        v-model:open="showTreatmentPlanForm"
        :plan="editingTreatmentPlan"
        :patient-id="patientId"
        @save="handleSaveTreatmentPlan"
      />

      <AddProcedureToTreatmentPlanSheet
        v-model:open="showAddProcedureSheet"
        :plan="selectedTreatmentPlan"
        @save="handleAddProcedure"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, type Component } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import {
  Loader2,
  AlertCircle,
  ChevronLeft,
  Phone,
  PlusCircle,
  Pencil,
  AlertTriangle,
  User,
  Calendar,
  Pill,
  FileHeart,
  ClipboardList,
  Receipt,
} from 'lucide-vue-next';
import PatientInfoPanel from '#/components/patients/PatientInfoPanel.vue';
import EncountersList from '#/components/patients/EncountersList.vue';
import PrescriptionsList from '#/components/patients/PrescriptionsList.vue';
import DentalChartPanel from '#/components/patients/DentalChartPanel.vue';
import TreatmentPlansList from '#/components/patients/TreatmentPlansList.vue';
import BillingPanel from '#/components/patients/BillingPanel.vue';
import {
  TreatmentPlanDetailSheet,
  TreatmentPlanFormSheet,
  AddProcedureToTreatmentPlanSheet,
} from '#/components/treatment-plans';
import type { TreatmentPlanRecord, TreatmentPlanItem } from '#/composables/treatment-plans';
import { MOCK_DATA, MOCK_ITEMS } from '#/boot/mock-data';

// Tab configuration interface
interface TabItem {
  id: string;
  label: string;
  icon: Component;
  count?: number;
}

const router = useRouter();
const route = useRoute();

// State
const loading = ref(true);
const patient = ref<any>(null);
const activeFolder = ref('info');

// Data loading states
const loadingEncounters = ref(false);
const loadingPrescriptions = ref(false);
const loadingDentalNotes = ref(false);
const loadingTreatmentPlans = ref(false);
const loadingInvoices = ref(false);

// Folder data
const patientEncounters = ref<any[]>([]);
const patientPrescriptions = ref<any[]>([]);
const dentalNotes = ref<any[]>([]);
const treatmentPlans = ref<TreatmentPlanRecord[]>([]);
const patientInvoices = ref<any[]>([]);

// Treatment Plan Sheet State
const showTreatmentPlanDetail = ref(false);
const showTreatmentPlanForm = ref(false);
const showAddProcedureSheet = ref(false);
const selectedTreatmentPlan = ref<TreatmentPlanRecord | null>(null);
const editingTreatmentPlan = ref<TreatmentPlanRecord | null>(null);

// Computed
const patientId = computed(() => route.params.id as string);

const patientInitials = computed(() => {
  if (!patient.value?.name?.full) return '?';
  const names = patient.value.name.full.split(' ');
  if (names.length >= 2) {
    return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
  }
  return patient.value.name.full.slice(0, 2).toUpperCase();
});

const patientAge = computed(() => {
  if (!patient.value?.dateOfBirth) return '?';
  const birthDate = new Date(patient.value.dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

const encountersCount = computed(() => patientEncounters.value.length);
const prescriptionsCount = computed(() => patientPrescriptions.value.length);
const invoicesCount = computed(() => patientInvoices.value.length);

// Tab configuration with counts
const tabs = computed<TabItem[]>(() => [
  { id: 'info', label: 'Patient Info', icon: User },
  { id: 'encounters', label: 'Encounters', icon: Calendar, count: encountersCount.value },
  { id: 'prescriptions', label: 'Prescriptions', icon: Pill, count: prescriptionsCount.value },
  { id: 'dental-chart', label: 'Dental Chart', icon: FileHeart },
  { id: 'treatment-plans', label: 'Treatment Plans', icon: ClipboardList },
  { id: 'billing', label: 'Billing', icon: Receipt, count: invoicesCount.value },
]);

// Valid tab IDs for query param validation
const validTabIds = ['info', 'encounters', 'prescriptions', 'dental-chart', 'treatment-plans', 'billing'];

// Load patient data and handle tab query param
onMounted(async () => {
  // Check for tab query param (e.g., ?tab=dental-chart)
  const tabFromQuery = route.query.tab as string;
  if (tabFromQuery && validTabIds.includes(tabFromQuery)) {
    activeFolder.value = tabFromQuery;
  }

  await fetchPatient();
});

// Watch for folder changes to load data
watch(activeFolder, async (newFolder) => {
  switch (newFolder) {
    case 'encounters':
      if (patientEncounters.value.length === 0) {
        await fetchEncounters();
      }
      break;
    case 'prescriptions':
      if (patientPrescriptions.value.length === 0) {
        await fetchPrescriptions();
      }
      break;
    case 'dental-chart':
      if (dentalNotes.value.length === 0) {
        await fetchDentalNotes();
      }
      break;
    case 'treatment-plans':
      if (treatmentPlans.value.length === 0) {
        await fetchTreatmentPlans();
      }
      break;
    case 'billing':
      if (patientInvoices.value.length === 0) {
        await fetchInvoices();
      }
      break;
  }
});

async function fetchPatient() {
  loading.value = true;
  try {
    console.log('[PatientDetailPage] Using mock data mode');
    await new Promise(resolve => setTimeout(resolve, 300));

    // Find patient from mock data
    const foundPatient = MOCK_ITEMS['medical-patients']?.[patientId.value] ||
      MOCK_DATA['medical-patients']?.find((p: any) => p.id === patientId.value);

    if (foundPatient) {
      patient.value = foundPatient;
      console.log('[PatientDetailPage] Loaded patient:', foundPatient.name?.full);

      // Pre-load encounters for count
      await fetchEncounters();
    } else {
      console.error('[PatientDetailPage] Patient not found:', patientId.value);
      patient.value = null;
    }
  } catch (error) {
    console.error('[PatientDetailPage] Failed to fetch patient:', error);
    patient.value = null;
  } finally {
    loading.value = false;
  }
}

async function fetchEncounters() {
  loadingEncounters.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 200));
    // Filter encounters for this patient
    patientEncounters.value = MOCK_DATA['medical-encounters']?.filter(
      (e: any) => e.patient?.id === patientId.value
    ) || [];
    console.log('[PatientDetailPage] Loaded encounters:', patientEncounters.value.length);
  } finally {
    loadingEncounters.value = false;
  }
}

async function fetchPrescriptions() {
  loadingPrescriptions.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 200));
    // Filter prescriptions from medical records
    patientPrescriptions.value = MOCK_DATA['medical-records']?.filter(
      (r: any) => r.patient === patientId.value && r.type === 'prescription'
    ) || [];
  } finally {
    loadingPrescriptions.value = false;
  }
}

async function fetchDentalNotes() {
  loadingDentalNotes.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 200));
    // Filter dental notes from medical records
    dentalNotes.value = MOCK_DATA['medical-records']?.filter(
      (r: any) => r.patient === patientId.value && r.type === 'dental-note'
    ) || [];
  } finally {
    loadingDentalNotes.value = false;
  }
}

async function fetchTreatmentPlans() {
  loadingTreatmentPlans.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 200));
    treatmentPlans.value = MOCK_DATA['treatment-plans']?.filter(
      (p: any) => p.patient?.id === patientId.value
    ) || [];
  } finally {
    loadingTreatmentPlans.value = false;
  }
}

async function fetchInvoices() {
  loadingInvoices.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 200));
    // Mock invoices - empty for now
    patientInvoices.value = [];
  } finally {
    loadingInvoices.value = false;
  }
}

// Handlers
function handleTabSelect(tabId: string) {
  activeFolder.value = tabId;
}

function handleEncounterSelect(encounter: any) {
  router.push({
    name: 'encounter-detail',
    params: { id: encounter.id },
  });
}

function handlePrescriptionSelect(prescription: any) {
  console.log('View prescription:', prescription.id);
}

function handleTreatmentPlanSelect(plan: TreatmentPlanRecord) {
  selectedTreatmentPlan.value = plan;
  showTreatmentPlanDetail.value = true;
}

function handleCreateTreatmentPlan() {
  editingTreatmentPlan.value = null;
  showTreatmentPlanForm.value = true;
}

function handleEditTreatmentPlan(plan: TreatmentPlanRecord) {
  editingTreatmentPlan.value = plan || selectedTreatmentPlan.value;
  showTreatmentPlanDetail.value = false;
  showTreatmentPlanForm.value = true;
}

function handleDeleteTreatmentPlan(plan: TreatmentPlanRecord) {
  const targetPlan = plan || selectedTreatmentPlan.value;
  if (!targetPlan) return;

  // In mock mode, just remove from the list
  const planId = targetPlan.id;
  treatmentPlans.value = treatmentPlans.value.filter(p => p.id !== planId);

  // Also update MOCK_DATA for persistence
  const mockPlans = MOCK_DATA['treatment-plans'];
  if (mockPlans) {
    const index = mockPlans.findIndex((p: any) => p.id === planId);
    if (index !== -1) {
      mockPlans.splice(index, 1);
    }
  }

  showTreatmentPlanDetail.value = false;
  selectedTreatmentPlan.value = null;
  console.log('[PatientDetailPage] Deleted treatment plan:', planId);
}

function handleSaveTreatmentPlan(data: { items: TreatmentPlanItem[]; notes: string }) {
  if (editingTreatmentPlan.value) {
    // Update existing plan
    const planIndex = treatmentPlans.value.findIndex(p => p.id === editingTreatmentPlan.value?.id);
    if (planIndex !== -1) {
      const totalCost = data.items.reduce((sum, item) => sum + (item.cost || 0), 0);
      treatmentPlans.value[planIndex] = {
        ...treatmentPlans.value[planIndex],
        items: data.items,
        notes: data.notes,
        totalCost,
      };

      // Update selectedTreatmentPlan if it's the same
      if (selectedTreatmentPlan.value?.id === editingTreatmentPlan.value.id) {
        selectedTreatmentPlan.value = treatmentPlans.value[planIndex];
      }
    }
    console.log('[PatientDetailPage] Updated treatment plan:', editingTreatmentPlan.value.id);
  } else {
    // Create new plan
    const totalCost = data.items.reduce((sum, item) => sum + (item.cost || 0), 0);
    const newPlan: TreatmentPlanRecord = {
      id: `mock-plan-${Date.now()}`,
      patient: {
        id: patientId.value,
        name: patient.value?.name,
      },
      status: 'pending',
      items: data.items,
      totalCost,
      notes: data.notes,
      createdAt: new Date(),
    };
    treatmentPlans.value.unshift(newPlan);

    // Also update MOCK_DATA
    if (!MOCK_DATA['treatment-plans']) {
      MOCK_DATA['treatment-plans'] = [];
    }
    MOCK_DATA['treatment-plans'].unshift(newPlan);

    console.log('[PatientDetailPage] Created treatment plan:', newPlan.id);
  }

  editingTreatmentPlan.value = null;
}

function handleUpdateItemStatus(itemId: string, status: 'pending' | 'completed' | 'cancelled') {
  if (!selectedTreatmentPlan.value) return;

  const plan = selectedTreatmentPlan.value;
  const updatedItems = plan.items.map(i => {
    if (i.id === itemId) {
      return { ...i, status };
    }
    return i;
  });

  // Check if all items are completed to update plan status
  const allCompleted = updatedItems.every(i => i.status === 'completed');
  const anyInProgress = updatedItems.some(i => i.status === 'completed') && !allCompleted;
  const planStatus = allCompleted ? 'completed' : anyInProgress ? 'in-progress' : 'pending';

  // Update in treatmentPlans array
  const planIndex = treatmentPlans.value.findIndex(p => p.id === plan.id);
  if (planIndex !== -1) {
    treatmentPlans.value[planIndex] = {
      ...treatmentPlans.value[planIndex],
      items: updatedItems,
      status: planStatus as any,
    };
    selectedTreatmentPlan.value = treatmentPlans.value[planIndex];
  }

  console.log('[PatientDetailPage] Updated item status:', itemId, status);
}

function handleRemoveItem(itemId: string) {
  if (!selectedTreatmentPlan.value) return;

  const plan = selectedTreatmentPlan.value;
  const updatedItems = plan.items.filter(i => i.id !== itemId);
  const totalCost = updatedItems.reduce((sum, i) => sum + (i.cost || 0), 0);

  // Update in treatmentPlans array
  const planIndex = treatmentPlans.value.findIndex(p => p.id === plan.id);
  if (planIndex !== -1) {
    treatmentPlans.value[planIndex] = {
      ...treatmentPlans.value[planIndex],
      items: updatedItems,
      totalCost,
    };
    selectedTreatmentPlan.value = treatmentPlans.value[planIndex];
  }

  console.log('[PatientDetailPage] Removed item:', itemId);
}

function handleAddProcedure(item: TreatmentPlanItem) {
  if (!selectedTreatmentPlan.value) return;

  const plan = selectedTreatmentPlan.value;
  const updatedItems = [...plan.items, item];
  const totalCost = updatedItems.reduce((sum, i) => sum + (i.cost || 0), 0);

  // Update in treatmentPlans array
  const planIndex = treatmentPlans.value.findIndex(p => p.id === plan.id);
  if (planIndex !== -1) {
    treatmentPlans.value[planIndex] = {
      ...treatmentPlans.value[planIndex],
      items: updatedItems,
      totalCost,
    };
    selectedTreatmentPlan.value = treatmentPlans.value[planIndex];
  }

  console.log('[PatientDetailPage] Added procedure:', item.procedure);
}

function handleInvoiceSelect(invoice: any) {
  router.push({
    name: 'billing-invoice-detail',
    params: { id: invoice.id },
  });
}

function navigateToNewEncounter() {
  router.push(`/encounters/new?patientId=${patientId.value}`);
}

function navigateToEdit() {
  router.push({
    name: 'patient-edit',
    params: { id: patientId.value },
  });
}
</script>

<style scoped>
.avatar {
  background-color: #FFCC5E;
}

.text-primary {
  color: #FFCC5E;
}

.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary-dark {
  background-color: #E6B84D;
}

.hover\:bg-primary-dark:hover {
  background-color: #E6B84D;
}

/* Horizontal Tabs Styling */
.tabs-list {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.tabs-list::-webkit-scrollbar {
  display: none;
}

.ipad-tab-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 16px;
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  background-color: transparent;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.ipad-tab-trigger:hover {
  background-color: #f3f4f6;
  color: #374151;
}

.ipad-tab-trigger.active {
  background-color: #FFCC5E;
  color: #1a1a1a;
  font-weight: 600;
}

.ipad-tab-trigger:focus {
  outline: none;
}

.ipad-tab-trigger:focus-visible {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}

.tab-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 10px;
  background-color: #e5e7eb;
  color: #4b5563;
}

.ipad-tab-trigger.active .tab-badge {
  background-color: rgba(26, 26, 26, 0.2);
  color: #1a1a1a;
}

.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>
