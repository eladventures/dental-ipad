<script setup lang="ts">
import { computed } from 'vue';
import {
  Pill,
  Calendar,
  User,
  FileText,
  Loader2,
  Clock,
  CheckCircle,
} from 'lucide-vue-next';

const props = defineProps<{
  prescriptions: any[];
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: 'select', prescription: any): void;
}>();

const sortedPrescriptions = computed(() => {
  if (!props.prescriptions) return [];
  return [...props.prescriptions].sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return dateB.getTime() - dateA.getTime();
  });
});

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};
</script>

<template>
  <div class="prescriptions-list">
    <!-- Header -->
    <div class="list-header mb-4">
      <h2 class="text-lg font-semibold text-gray-900">Prescriptions</h2>
      <p class="text-sm text-gray-500">{{ sortedPrescriptions.length }} total prescriptions</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state flex flex-col items-center justify-center py-12">
      <Loader2 class="w-8 h-8 text-primary animate-spin" />
      <p class="text-sm text-gray-500 mt-3">Loading prescriptions...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="sortedPrescriptions.length === 0" class="empty-state flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-200">
      <Pill class="w-12 h-12 text-gray-300" />
      <p class="text-gray-600 font-medium mt-3">No prescriptions</p>
      <p class="text-sm text-gray-500 mt-1">Prescriptions will appear here when created during encounters</p>
    </div>

    <!-- Prescriptions Grid -->
    <div v-else class="prescriptions-grid space-y-3">
      <button
        v-for="prescription in sortedPrescriptions"
        :key="prescription.id"
        class="prescription-card w-full bg-white border border-gray-200 rounded-xl p-4 text-left hover:border-primary/50 hover:shadow-md transition-all active:scale-[0.99]"
        @click="emit('select', prescription)"
      >
        <div class="flex items-start gap-4">
          <!-- Icon -->
          <div class="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <Pill class="w-5 h-5 text-blue-600" />
          </div>

          <!-- Content -->
          <div class="flex-1 min-w-0">
            <h3 class="text-sm font-semibold text-gray-900">
              {{ prescription.medicine || prescription.name || 'Prescription' }}
            </h3>
            <p v-if="prescription.dosage" class="text-xs text-gray-500 mt-0.5">
              {{ prescription.dosage }} • {{ prescription.frequency }}
            </p>

            <!-- Meta Row -->
            <div class="flex items-center gap-4 mt-2 text-xs text-gray-500">
              <span class="flex items-center gap-1">
                <Calendar class="w-3 h-3" />
                {{ formatDate(prescription.createdAt) }}
              </span>
              <span v-if="prescription.prescribingDoctor" class="flex items-center gap-1">
                <User class="w-3 h-3" />
                {{ prescription.prescribingDoctor }}
              </span>
            </div>
          </div>

          <!-- Status -->
          <div class="flex-shrink-0 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-600">
            <CheckCircle class="w-3 h-3" />
            Active
          </div>
        </div>
      </button>
    </div>
  </div>
</template>

<style scoped>
.text-primary {
  color: #FFCC5E;
}

.hover\:border-primary\/50:hover {
  border-color: rgba(255, 204, 94, 0.5);
}

.prescription-card {
  cursor: pointer;
}

.prescription-card:focus {
  outline: none;
}

.prescription-card:focus-visible {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}
</style>
