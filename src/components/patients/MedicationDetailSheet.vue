<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="show && medication" class="sheet-overlay" @click="close">
        <div class="sheet-container" @click.stop>
          <div class="sheet-header border-b border-gray-200 p-4">
            <h2 class="text-xl font-bold text-gray-900">Medication Details</h2>
            <button @click="close" class="close-btn h-touch-sm w-touch-sm flex items-center justify-center">
              <X :size="24" class="text-gray-600" />
            </button>
          </div>

          <div class="sheet-content p-4 overflow-y-auto">
            <div class="medication-details space-y-4">
              <!-- Medicine Name -->
              <div>
                <h3 class="text-2xl font-bold text-gray-900 mb-2">{{ medication.medicine }}</h3>
              </div>

              <!-- Dosage & Frequency -->
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <p class="text-xs text-gray-500 uppercase mb-1">Dosage</p>
                  <p class="font-semibold text-gray-900">{{ medication.dosage }}</p>
                </div>
                <div>
                  <p class="text-xs text-gray-500 uppercase mb-1">Frequency</p>
                  <p class="font-semibold text-gray-900">{{ medication.frequency }}</p>
                </div>
              </div>

              <!-- Duration -->
              <div v-if="medication.duration">
                <p class="text-xs text-gray-500 uppercase mb-1">Duration</p>
                <p class="font-semibold text-gray-900">{{ medication.duration }}</p>
              </div>

              <!-- Dates -->
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <p class="text-xs text-gray-500 uppercase mb-1">Start Date</p>
                  <p class="font-semibold text-gray-900">{{ formatDate(medication.startDate) }}</p>
                </div>
                <div v-if="medication.endDate">
                  <p class="text-xs text-gray-500 uppercase mb-1">End Date</p>
                  <p class="font-semibold text-gray-900">{{ formatDate(medication.endDate) }}</p>
                </div>
              </div>

              <!-- Prescribing Doctor -->
              <div v-if="medication.prescribingDoctor">
                <p class="text-xs text-gray-500 uppercase mb-1">Prescribing Doctor</p>
                <p class="font-semibold text-gray-900">{{ medication.prescribingDoctor }}</p>
              </div>

              <!-- Instructions -->
              <div v-if="medication.instructions">
                <p class="text-xs text-gray-500 uppercase mb-1">Instructions</p>
                <p class="text-gray-900">{{ medication.instructions }}</p>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="sheet-footer border-t border-gray-200 p-4 space-y-3">
            <button
              @click="handleEdit"
              class="w-full h-touch-md bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-base transition-colors"
            >
              Edit Medication
            </button>
            <button
              @click="handleDiscontinue"
              class="w-full h-touch-md bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-base transition-colors"
            >
              Discontinue Medication
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { X } from 'lucide-vue-next';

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
  show: boolean;
  medication: Medication | null;
}

interface Emits {
  (e: 'update:show', value: boolean): void;
  (e: 'edit'): void;
  (e: 'discontinue'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const close = () => {
  emit('update:show', false);
};

const handleEdit = () => {
  emit('edit');
};

const handleDiscontinue = () => {
  emit('discontinue');
};

const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};
</script>

<style scoped>
.sheet-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 9999;
}

.sheet-container {
  background: white;
  width: 100%;
  max-height: 80vh;
  border-radius: 1rem 1rem 0 0;
  display: flex;
  flex-direction: column;
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.sheet-content {
  flex: 1;
  overflow-y: auto;
}

.sheet-footer {
  flex-shrink: 0;
}

.close-btn {
  border-radius: 0.5rem;
  transition: background-color 150ms;
}

.close-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

/* Slide up animation */
.sheet-enter-active,
.sheet-leave-active {
  transition: all 300ms ease;
}

.sheet-enter-active .sheet-container,
.sheet-leave-active .sheet-container {
  transition: transform 300ms ease;
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.sheet-enter-from .sheet-container,
.sheet-leave-to .sheet-container {
  transform: translateY(100%);
}

.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary-dark {
  background-color: #E6B84D;
}
</style>
