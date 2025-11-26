<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="show" class="sheet-overlay" @click="close">
        <div class="sheet-container" @click.stop>
          <div class="sheet-header border-b border-gray-200 p-4">
            <h2 class="text-xl font-bold text-gray-900">Allergies</h2>
            <button @click="close" class="close-btn h-touch-sm w-touch-sm flex items-center justify-center">
              <X :size="24" class="text-gray-600" />
            </button>
          </div>

          <div class="sheet-content p-4 overflow-y-auto">
            <!-- No Allergies State -->
            <div v-if="!hasAllergies" class="empty-state text-center py-12">
              <CheckCircle :size="64" class="text-green-500 mx-auto mb-4" />
              <p class="text-lg font-medium text-gray-900 mb-2">No Known Allergies</p>
              <p class="text-sm text-gray-600">This patient has no recorded allergies.</p>
            </div>

            <!-- Allergies List -->
            <div v-else class="allergies-list space-y-4">
              <div
                v-for="(allergy, index) in allergies"
                :key="index"
                class="allergy-card bg-white border-2 border-red-200 rounded-lg p-4"
              >
                <div class="flex items-start gap-3">
                  <AlertTriangle :size="20" class="text-red-600 flex-shrink-0 mt-1" />
                  <div class="flex-1">
                    <h3 class="font-bold text-gray-900 text-base mb-2">{{ allergy.name }}</h3>
                    <div class="space-y-1 text-sm text-gray-600">
                      <p v-if="allergy.reaction">
                        <span class="font-medium">Reaction:</span> {{ allergy.reaction }}
                      </p>
                      <p v-if="allergy.severity">
                        <span class="font-medium">Severity:</span>
                        <span :class="severityClass(allergy.severity)">
                          {{ allergy.severity }}
                        </span>
                      </p>
                      <p v-if="allergy.dateRecorded">
                        <span class="font-medium">Recorded:</span> {{ formatDate(allergy.dateRecorded) }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Edit Button -->
          <div class="sheet-footer border-t border-gray-200 p-4">
            <button
              @click="handleEdit"
              class="w-full h-touch-md bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-base transition-colors"
            >
              Edit Allergies
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { X, AlertTriangle, CheckCircle } from 'lucide-vue-next';

interface Allergy {
  name: string;
  reaction?: string;
  severity?: 'mild' | 'moderate' | 'severe';
  dateRecorded?: string;
}

interface Props {
  show: boolean;
  allergies: Allergy[];
}

interface Emits {
  (e: 'update:show', value: boolean): void;
  (e: 'edit'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const hasAllergies = computed(() => props.allergies && props.allergies.length > 0);

const close = () => {
  emit('update:show', false);
};

const handleEdit = () => {
  emit('edit');
  close();
};

const severityClass = (severity: string) => {
  const classes = {
    mild: 'text-yellow-600 font-medium',
    moderate: 'text-orange-600 font-medium',
    severe: 'text-red-600 font-bold',
  };
  return classes[severity as keyof typeof classes] || '';
};

const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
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
  max-height: 70vh;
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
