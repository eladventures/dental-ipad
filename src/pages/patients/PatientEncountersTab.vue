<template>
  <div class="patient-encounters-tab">
    <div v-if="loading" class="loading text-center py-12">
      <Loader2 :size="48" class="mx-auto animate-spin text-primary" />
      <p class="text-sm text-gray-500 mt-4">Loading encounters...</p>
    </div>

    <div v-else-if="sortedEncounters.length" class="encounters-list space-y-3">
      <button
        v-for="encounter in sortedEncounters"
        :key="encounter._id"
        @click="navigateToEncounter(encounter._id)"
        class="encounter-card w-full h-touch-lg bg-white rounded-lg border border-gray-200 p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div class="encounter-info text-left flex-1">
          <p class="font-semibold text-base text-gray-900">{{ formatDate(encounter.date) }}</p>
          <p class="text-sm text-gray-600 mt-1">{{ encounter.type }}</p>
          <p class="text-sm text-gray-500 truncate">{{ encounter.chiefComplaint }}</p>
          <p class="text-xs text-gray-400 mt-1">{{ encounter.clinician }}</p>
        </div>
        <ChevronRight :size="20" class="text-gray-400 flex-shrink-0 ml-3" />
      </button>
    </div>

    <div v-else class="empty-state text-center py-16">
      <ClipboardList :size="64" class="text-gray-300 mx-auto mb-6" />
      <p class="text-lg font-medium text-gray-900 mb-2">No Previous Encounters</p>
      <p class="text-sm text-gray-600 mb-8">This patient has no recorded encounters.</p>
      <button
        @click="startNewEncounter"
        class="w-full max-w-md mx-auto h-touch-lg flex items-center justify-center bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-lg transition-colors"
      >
        Start New Encounter
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Loader2, ChevronRight, ClipboardList } from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();

const loading = ref(true);
const encounters = ref<any[]>([]);

const patientId = computed(() => route.params.id as string);

const mockEncounters = [
  {
    _id: 'e1',
    date: '2024-01-20',
    type: 'Outpatient Visit',
    chiefComplaint: 'Tooth pain on lower right molar',
    clinician: 'Dr. Juan dela Cruz',
  },
  {
    _id: 'e2',
    date: '2023-12-15',
    type: 'Follow-up Visit',
    chiefComplaint: 'Post-extraction check-up',
    clinician: 'Dr. Maria Santos',
  },
  {
    _id: 'e3',
    date: '2023-11-10',
    type: 'Emergency Visit',
    chiefComplaint: 'Severe toothache, swollen gums',
    clinician: 'Dr. Juan dela Cruz',
  },
];

const sortedEncounters = computed(() => {
  return [...encounters.value].sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
});

onMounted(async () => {
  await fetchEncounters();
});

async function fetchEncounters() {
  loading.value = true;
  try {
    await new Promise(resolve => setTimeout(resolve, 500));
    encounters.value = mockEncounters;
  } catch (error) {
    console.error('Failed to fetch encounters:', error);
    encounters.value = [];
  } finally {
    loading.value = false;
  }
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function navigateToEncounter(encounterId: string) {
  router.push(`/encounters/${encounterId}`);
}

function startNewEncounter() {
  router.push(`/encounters/new?patientId=${patientId.value}`);
}
</script>

<style scoped>
.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary-dark {
  background-color: #E6B84D;
}

.text-primary {
  color: #FFCC5E;
}
</style>
