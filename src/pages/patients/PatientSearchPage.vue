<template>
  <div class="patient-search-page p-6">
    <!-- Search Input -->
    <div class="search-bar mb-6">
      <div class="relative">
        <input
          ref="searchInput"
          v-model="searchQueryInput"
          @input="handleSearch"
          type="search"
          placeholder="Search by name, ID, or phone"
          class="w-full h-touch-md pl-12 pr-12 rounded-lg border border-gray-300 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 text-base"
          autofocus
        />
        <Search :size="20" class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <button
          v-if="searchQueryInput"
          @click="clearSearch"
          class="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-gray-100 rounded-full"
        >
          <X :size="20" class="text-gray-400" />
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading text-center py-12">
      <Loader2 :size="48" class="mx-auto animate-spin text-primary" />
      <p class="text-sm text-gray-500 mt-4">Searching...</p>
    </div>

    <!-- Results List -->
    <div v-else-if="patients && patients.length > 0" class="results space-y-3">
      <button
        v-for="patient in patients"
        :key="patient._id"
        @click="navigateToPatient(patient._id)"
        class="patient-card w-full h-touch-lg bg-white rounded-lg border border-gray-200 p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div class="patient-info text-left flex-1">
          <p class="font-semibold text-base text-gray-900">{{ patient.name?.full || 'Unknown Patient' }}</p>
          <p class="text-sm text-gray-600 mt-1">
            ID: {{ patient.patientId || 'N/A' }} • Age: {{ patient.age || 'N/A' }} • {{ patient.phone || 'No phone' }}
          </p>
        </div>
        <ChevronRight :size="20" class="text-gray-400 flex-shrink-0 ml-3" />
      </button>
    </div>

    <!-- Empty State (No Results) -->
    <div v-else-if="searchQueryInput.length >= 3" class="empty-state text-center py-16">
      <Search :size="64" class="text-gray-300 mx-auto mb-6" />
      <p class="text-lg font-medium text-gray-900 mb-2">No patients found</p>
      <p class="text-sm text-gray-600 mb-8">No results for "{{ searchQueryInput }}". Try a different search.</p>
      <button
        @click="navigateToNewPatient"
        class="w-full max-w-md mx-auto h-touch-lg flex items-center justify-center bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-lg transition-colors"
      >
        Create New Patient
      </button>
    </div>

    <!-- Initial State (Less than 3 characters) -->
    <div v-else class="instructions text-center py-16">
      <Search :size="64" class="text-gray-300 mx-auto mb-6" />
      <p class="text-gray-600">Enter at least 3 characters to search</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useDebounceFn } from '@vueuse/core';
import { Search, X, ChevronRight, Loader2 } from 'lucide-vue-next';

const router = useRouter();

const searchInput = ref<HTMLInputElement | null>(null);
const searchQueryInput = ref('');
const searchQuery = ref('');
const loading = ref(false);
const patients = ref<any[]>([]);

// Mock patient data for now
const mockPatients = [
  { _id: '1', name: { full: 'Juan dela Cruz' }, patientId: 'P-12345', age: 35, phone: '+63 917 123 4567' },
  { _id: '2', name: { full: 'Maria Santos' }, patientId: 'P-12346', age: 28, phone: '+63 917 234 5678' },
  { _id: '3', name: { full: 'Pedro Reyes' }, patientId: 'P-12347', age: 42, phone: '+63 917 345 6789' },
  { _id: '4', name: { full: 'Ana Garcia' }, patientId: 'P-12348', age: 31, phone: '+63 917 456 7890' },
  { _id: '5', name: { full: 'Jose Gonzales' }, patientId: 'P-12349', age: 55, phone: '+63 917 567 8901' },
];

// Debounced search function
const debouncedSearch = useDebounceFn(async (query: string) => {
  if (query.length < 3) {
    patients.value = [];
    return;
  }

  loading.value = true;
  searchQuery.value = query;

  try {
    // TODO: Replace with actual API call
    // const response = await sdk.service('medical-patients').find({
    //   query: { $search: query, $limit: 20 }
    // });
    // patients.value = response.data;

    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 500));

    // Filter mock patients by query
    const lowerQuery = query.toLowerCase();
    patients.value = mockPatients.filter(p =>
      p.name.full.toLowerCase().includes(lowerQuery) ||
      p.patientId.toLowerCase().includes(lowerQuery) ||
      p.phone.includes(query)
    );
  } catch (error) {
    console.error('Failed to search patients:', error);
    patients.value = [];
  } finally {
    loading.value = false;
  }
}, 300);

const handleSearch = (event: Event) => {
  const target = event.target as HTMLInputElement;
  debouncedSearch(target.value);
};

const clearSearch = () => {
  searchQueryInput.value = '';
  searchQuery.value = '';
  patients.value = [];
};

const navigateToPatient = (patientId: string) => {
  router.push(`/patients/${patientId}`);
};

const navigateToNewPatient = () => {
  router.push('/patients/new');
};
</script>

<style scoped>
.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary-dark {
  background-color: #E6B84D;
}

.border-primary {
  border-color: #FFCC5E;
}

.focus\:border-primary:focus {
  border-color: #FFCC5E;
}

.focus\:ring-primary\/20:focus {
  --tw-ring-color: rgba(255, 204, 94, 0.2);
}

.text-primary {
  color: #FFCC5E;
}
</style>
