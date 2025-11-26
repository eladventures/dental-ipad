<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { PatientCardItem } from '@lfh/ui/components/emr/patient/patient-item';
import { fromRawPerson } from '#/composables/person';
import { usePatientCentric } from '#/composables/pxcentric';
import { useLongPress } from '#/composables/useLongPress';
import PatientActionModal from '#/components/patients/PatientActionModal.vue';
import { Search, Users, Clock, Loader2, UserPlus } from 'lucide-vue-next';
import { MOCK_DATA, MOCK_ITEMS } from '#/boot/mock-data';

const router = useRouter();

// Check if we're in mock mode
const USE_MOCK_DATA = import.meta.env.DEV && !import.meta.env.VITE_USE_BACKEND;

// Patient centric actions
const { onSelectPatient, onCreateEncounter, onCreateMedicalRecord } = usePatientCentric();

// View mode: 'recent' (default) or 'all'
const viewMode = ref<'recent' | 'all'>('recent');

// Search query
const searchQuery = ref('');

// Modal state
const showActionModal = ref(false);
const selectedPatient = ref<any>(null);

// Patient data state (for mock mode)
const patientsData = ref<any[] | null>(null);
const isLoading = ref(true);
const error = ref<Error | null>(null);

// Load patients - either from mock data or SDK
onMounted(async () => {
  if (USE_MOCK_DATA) {
    console.log('[PatientsPageNew] Using mock data mode');
    // Simulate brief loading delay for realism
    await new Promise(resolve => setTimeout(resolve, 300));
    patientsData.value = MOCK_DATA['medical-patients'] || [];
    console.log('[PatientsPageNew] Loaded mock patients:', patientsData.value.length);
    isLoading.value = false;
  } else {
    // In real mode, dynamically import and use SDK composable
    try {
      const { useEmrPatients } = await import('@lfh/sdk/emr');
      const result = useEmrPatients({
        populatePersonalDetails: true,
        includeEncounters: true,
        includeRaw: true,
      });
      // Watch the SDK's reactive state
      const unwatch = result.data && typeof result.data === 'object';
      if (result.data) {
        patientsData.value = Array.isArray(result.data.value)
          ? result.data.value
          : result.data.value?.data || [];
      }
      isLoading.value = result.isLoading?.value ?? false;
      error.value = result.error?.value ?? null;
    } catch (err) {
      console.error('[PatientsPageNew] Failed to load SDK:', err);
      error.value = err as Error;
      isLoading.value = false;
    }
  }
});

// Get patient list from response
const allPatients = computed(() => {
  if (!patientsData.value) return [];
  return patientsData.value;
});

// Recent patients: those with recent encounters or recently created
const recentPatients = computed(() => {
  if (!allPatients.value.length) return [];

  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  return allPatients.value.filter((patient: any) => {
    // Has encounters today or this week
    if (patient.encountersCount > 0) return true;

    // Created in last 7 days
    const createdAt = new Date(patient.createdAt);
    if (createdAt >= sevenDaysAgo) return true;

    return false;
  }).slice(0, 20); // Limit to 20 recent patients
});

// Filtered patients based on view mode and search
const displayedPatients = computed(() => {
  const baseList = viewMode.value === 'recent' ? recentPatients.value : allPatients.value;

  if (!searchQuery.value.trim()) return baseList;

  const query = searchQuery.value.toLowerCase();
  return baseList.filter((patient: any) => {
    const name = patient.name?.full || patient.personalDetailsRaw?.name?.full || '';
    const patientId = patient.patientId || '';
    const phone = patient.contact?.phone || '';

    return name.toLowerCase().includes(query) ||
           patientId.toLowerCase().includes(query) ||
           phone.includes(query);
  });
});

// Handle quick tap - navigate to patient detail (folder view)
const handleQuickTap = (patient: any) => {
  router.push({
    name: 'patient-detail',
    params: { id: patient.id || patient._id },
  });
};

// Handle long press - open modal
const handleLongPress = (patient: any) => {
  selectedPatient.value = patient;
  showActionModal.value = true;
};

// Create long-press handler for each patient
const createLongPressHandlers = (patient: any) => {
  return useLongPress({
    delay: 500,
    onLongPress: () => handleLongPress(patient),
    onTap: () => handleQuickTap(patient),
  });
};

// Helper to create mock encounter and navigate (for mock mode)
const createMockEncounterAndNavigate = (patient: any) => {
  const mockEncounterId = `mock-encounter-new-${Date.now()}`;
  const patientId = patient.id || patient._id;

  // Build complete patient object for embedding and lookup
  const patientData = {
    id: patientId,
    _id: patientId,
    name: patient.name || patient.personalDetailsRaw?.name || { full: 'Unknown Patient' },
    sex: patient.sex || patient.personalDetailsRaw?.sex,
    dateOfBirth: patient.dateOfBirth || patient.personalDetailsRaw?.dateOfBirth,
    // Include raw data for components that expect it
    ...patient.personalDetailsRaw,
  };

  const newEncounter = {
    id: mockEncounterId,
    _id: mockEncounterId,
    patient: patientData,
    type: 'outpatient',
    chiefComplaint: '',
    status: 'in-progress',
    startedAt: new Date().toISOString(),
    finishedAt: null,
    createdAt: new Date().toISOString(),
    recordsCount: 0,
  };

  // Add to MOCK_DATA array for list queries
  if (MOCK_DATA['medical-encounters']) {
    MOCK_DATA['medical-encounters'].unshift(newEncounter);
  }

  // Add to MOCK_ITEMS for single-item get() lookups by SDK
  if (!MOCK_ITEMS['medical-encounters']) {
    MOCK_ITEMS['medical-encounters'] = {};
  }
  MOCK_ITEMS['medical-encounters'][mockEncounterId] = newEncounter;

  // Also register patient in personal-details for usePatient() lookup
  if (!MOCK_ITEMS['personal-details']) {
    MOCK_ITEMS['personal-details'] = {};
  }
  MOCK_ITEMS['personal-details'][patientId] = patientData;

  console.log('[PatientsPageNew] Created mock encounter:', mockEncounterId, 'for patient:', patientId);

  // Navigate to encounter workspace with both encounter and patient IDs
  router.push({
    name: 'emr-encounter-workspace',
    query: { encounter: mockEncounterId, patient: patientId },
  });
};

// Modal action handlers - centralized navigation logic
const handleModalAction = (action: string) => {
  if (!selectedPatient.value) return;

  const patient = selectedPatient.value;
  const patientId = patient.id || patient._id;

  showActionModal.value = false;

  switch (action) {
    case 'view-encounters':
      router.push({
        name: 'emr-patient-encounters',
        params: { id: patientId },
      });
      break;
    case 'add-encounter':
    case 'add-prescription':
      // In mock mode: create mock encounter and navigate
      // In real mode: use pxcentric composable
      if (USE_MOCK_DATA) {
        createMockEncounterAndNavigate(patient);
      } else {
        onSelectPatient(patient, { toggleOpen: false });
        onCreateEncounter();
      }
      break;
    case 'account-summary':
      router.push({
        name: 'billing-reports-accounts-details',
        params: { id: patientId },
      });
      break;
    case 'bill-patient':
      // billing-pos doesn't support patient query param
      // Use billing-customers-transactions instead
      router.push({
        name: 'billing-customers-transactions',
        params: { id: patientId },
      });
      break;
    case 'view-history':
      onSelectPatient(patient);
      break;
    case 'dental-chart':
      router.push({
        name: 'patient-detail',
        params: { id: patientId },
        query: { tab: 'dental-chart' },
      });
      break;
  }
};

// Additional modal action handlers
const handlePatientInfo = () => {
  if (!selectedPatient.value) return;
  const patientId = selectedPatient.value.id || selectedPatient.value._id;
  showActionModal.value = false;
  router.push({
    name: 'patient-detail',
    params: { id: patientId },
  });
};

const handlePatientEdit = () => {
  if (!selectedPatient.value) return;
  const patientId = selectedPatient.value.id || selectedPatient.value._id;
  showActionModal.value = false;
  router.push({
    name: 'patient-edit',
    params: { id: patientId },
  });
};

const handlePatientDelete = () => {
  // Show confirmation dialog or handle delete
  console.log('Delete patient:', selectedPatient.value?.id);
  // TODO: Implement delete confirmation
};

// Navigate to create new patient
const navigateToNewPatient = () => {
  router.push('/patients/new');
};
</script>

<template>
  <div class="patients-page-new h-full flex flex-col bg-gray-50">
    <!-- Header with Search and Toggle -->
    <div class="page-header bg-white border-b border-gray-200 px-4 py-4 space-y-4">
      <!-- Search Bar -->
      <div class="search-bar relative">
        <Search class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search patients by name, ID, or phone..."
          class="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-300 bg-white text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <!-- View Toggle + New Patient Button -->
      <div class="flex items-center justify-between">
        <div class="view-toggle flex rounded-xl border border-gray-300 overflow-hidden">
          <button
            :class="[
              'toggle-btn flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors',
              viewMode === 'recent'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            ]"
            @click="viewMode = 'recent'"
          >
            <Clock class="w-4 h-4" />
            Recent
          </button>
          <button
            :class="[
              'toggle-btn flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors',
              viewMode === 'all'
                ? 'bg-primary text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            ]"
            @click="viewMode = 'all'"
          >
            <Users class="w-4 h-4" />
            All Patients
          </button>
        </div>

        <button
          class="new-patient-btn flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-xl font-medium transition-colors"
          @click="navigateToNewPatient"
        >
          <UserPlus class="w-4 h-4" />
          New Patient
        </button>
      </div>
    </div>

    <!-- Patient Grid -->
    <div class="patient-grid flex-1 overflow-y-auto p-4">
      <!-- Loading State -->
      <div v-if="isLoading" class="loading-state flex flex-col items-center justify-center h-64">
        <Loader2 class="w-12 h-12 text-primary animate-spin" />
        <p class="text-gray-500 mt-4">Loading patients...</p>
      </div>

      <!-- Empty State -->
      <div
        v-else-if="displayedPatients.length === 0"
        class="empty-state flex flex-col items-center justify-center h-64"
      >
        <Users class="w-16 h-16 text-gray-300 mb-4" />
        <p class="text-lg font-medium text-gray-700 mb-2">
          {{ searchQuery ? 'No patients found' : (viewMode === 'recent' ? 'No recent patients' : 'No patients yet') }}
        </p>
        <p class="text-gray-500 text-center max-w-md">
          {{ searchQuery
            ? `No results for "${searchQuery}". Try a different search.`
            : (viewMode === 'recent'
              ? 'Patients you\'ve seen recently will appear here.'
              : 'Add your first patient to get started.')
          }}
        </p>
        <button
          v-if="!searchQuery"
          class="mt-6 px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-medium transition-colors"
          @click="navigateToNewPatient"
        >
          Add First Patient
        </button>
      </div>

      <!-- Patient Cards Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <div
          v-for="patient in displayedPatients"
          :key="patient.id || patient._id"
          class="patient-card-wrapper"
        >
          <!-- Long-press enabled card -->
          <div
            :class="[
              'patient-card-touch bg-white rounded-xl border-2 border-gray-200 overflow-hidden transition-all duration-200 cursor-pointer select-none',
              'hover:border-primary/50 hover:shadow-md',
              'active:scale-[0.98] active:border-primary'
            ]"
            v-bind="(() => {
              const handlers = createLongPressHandlers(patient);
              return {
                onPointerdown: handlers.onPointerDown,
                onPointerup: handlers.onPointerUp,
                onPointerleave: handlers.onPointerLeave,
                onPointercancel: handlers.onPointerCancel,
              };
            })()"
          >
            <PatientCardItem
              class="p-4"
              :patient="fromRawPerson(patient.personalDetailsRaw || patient)"
              :encounter-count="patient.encountersCount"
            />
            <div class="card-hint px-4 pb-3 text-xs text-gray-400 text-center">
              Tap to view • Hold for actions
            </div>
          </div>
        </div>
      </div>

      <!-- Results count -->
      <div v-if="displayedPatients.length > 0" class="results-count text-center py-4 text-sm text-gray-500">
        Showing {{ displayedPatients.length }}
        {{ viewMode === 'recent' ? 'recent' : '' }}
        patient{{ displayedPatients.length !== 1 ? 's' : '' }}
      </div>
    </div>

    <!-- Patient Action Modal -->
    <PatientActionModal
      v-model:open="showActionModal"
      :patient="selectedPatient"
      @action="handleModalAction"
      @info="handlePatientInfo"
      @edit="handlePatientEdit"
      @delete="handlePatientDelete"
    />
  </div>
</template>

<style scoped>
.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary-dark {
  background-color: #E6B84D;
}

.hover\:bg-primary-dark:hover {
  background-color: #E6B84D;
}

.text-primary {
  color: #FFCC5E;
}

.border-primary {
  border-color: #FFCC5E;
}

.border-primary\/50 {
  border-color: rgba(255, 204, 94, 0.5);
}

.focus\:border-primary:focus {
  border-color: #FFCC5E;
}

.focus\:ring-primary\/20:focus {
  --tw-ring-color: rgba(255, 204, 94, 0.2);
}

.hover\:border-primary\/50:hover {
  border-color: rgba(255, 204, 94, 0.5);
}

.active\:border-primary:active {
  border-color: #FFCC5E;
}

/* Touch-friendly card sizing */
.patient-card-touch {
  min-height: 120px;
  touch-action: manipulation;
  -webkit-user-select: none;
  user-select: none;
}

/* Prevent text selection on long press */
.patient-card-touch * {
  -webkit-user-select: none;
  user-select: none;
}

/* Smooth scale transition */
.active\:scale-\[0\.98\]:active {
  transform: scale(0.98);
}
</style>
