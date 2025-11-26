<template>
  <div class="medications-card bg-white rounded-lg border border-gray-200 p-4">
    <h3 class="text-lg font-semibold mb-4 text-gray-900">Current Medications</h3>

    <!-- Medications List -->
    <div v-if="sortedMedications.length" class="medications-list space-y-2">
      <button
        v-for="med in sortedMedications"
        :key="med._id"
        @click="selectMedication(med)"
        class="medication-item w-full h-20 bg-gray-50 rounded-lg p-3 text-left hover:bg-gray-100 transition-colors"
      >
        <p class="font-semibold text-base text-gray-900">{{ med.medicine }}</p>
        <p class="text-sm text-gray-600">{{ med.dosage }} - {{ med.frequency }}</p>
        <p class="text-xs text-gray-500">Started: {{ formatDate(med.startDate) }}</p>
      </button>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state text-center py-8">
      <Pill :size="48" class="text-gray-300 mx-auto mb-2" />
      <p class="text-gray-500">No current medications</p>
    </div>

    <!-- Medication Detail Sheet -->
    <MedicationDetailSheet
      v-model:show="showDetailSheet"
      :medication="selectedMedication"
      @edit="handleEdit"
      @discontinue="handleDiscontinue"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { Pill } from 'lucide-vue-next';
import MedicationDetailSheet from './MedicationDetailSheet.vue';

interface Medication {
  _id: string;
  medicine: string;
  dosage: string;
  frequency: string;
  duration?: string;
  startDate: string;
  endDate?: string;
  prescribingDoctor?: string;
  instructions?: string;
}

interface Props {
  medications: Medication[];
}

const props = defineProps<Props>();

const showDetailSheet = ref(false);
const selectedMedication = ref<Medication | null>(null);

const sortedMedications = computed(() => {
  if (!props.medications) return [];
  return [...props.medications].sort((a, b) => {
    const dateA = new Date(a.startDate).getTime();
    const dateB = new Date(b.startDate).getTime();
    return dateB - dateA; // Newest first
  });
});

const selectMedication = (medication: Medication) => {
  selectedMedication.value = medication;
  showDetailSheet.value = true;
};

const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const handleEdit = () => {
  // TODO: Navigate to edit medication page
  console.log('Edit medication:', selectedMedication.value);
  showDetailSheet.value = false;
};

const handleDiscontinue = () => {
  // TODO: Implement discontinue medication logic
  console.log('Discontinue medication:', selectedMedication.value);
  showDetailSheet.value = false;
};
</script>

<style scoped>
.h-20 {
  height: 5rem; /* 80px */
}
</style>
