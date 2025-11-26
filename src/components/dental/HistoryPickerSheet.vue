<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="show" class="sheet-overlay" @click="handleClose">
        <div class="sheet-container" @click.stop>
          <!-- Header -->
          <div class="sheet-header">
            <h2 class="text-xl font-bold text-gray-900">View Historical Chart</h2>
            <button
              @click="handleClose"
              class="h-touch-sm w-touch-sm flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Close"
            >
              <X :size="24" class="text-gray-600" />
            </button>
          </div>

          <!-- Content -->
          <div class="sheet-content">
            <div class="history-picker">
              <p class="text-sm text-gray-600 mb-4">Select a previous encounter to view the dental chart:</p>

              <!-- Historical Encounters List -->
              <div class="space-y-2">
                <button
                  v-for="encounter in historicalEncounters"
                  :key="encounter.id"
                  @click="handleSelectEncounter(encounter)"
                  class="w-full p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors text-left"
                >
                  <p class="font-semibold text-gray-900">{{ encounter.date }}</p>
                  <p class="text-sm text-gray-600 mt-1">{{ encounter.type }}</p>
                  <p v-if="encounter.notes" class="text-xs text-gray-500 mt-1">{{ encounter.notes }}</p>
                </button>

                <div v-if="historicalEncounters.length === 0" class="text-center py-8">
                  <p class="text-gray-500">No previous dental charts found</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { X } from 'lucide-vue-next';

interface HistoricalEncounter {
  id: string;
  date: string;
  type: string;
  notes?: string;
  chartData: any[];
}

const props = defineProps<{
  show: boolean;
  patientId?: string;
}>();

const emit = defineEmits<{
  (e: 'update:show', show: boolean): void;
  (e: 'select-encounter', encounter: HistoricalEncounter): void;
}>();

const historicalEncounters = ref<HistoricalEncounter[]>([]);

watch(() => props.show, async (newValue) => {
  if (newValue && props.patientId) {
    await loadHistoricalEncounters();
  }
});

async function loadHistoricalEncounters() {
  // TODO: Replace with actual API call
  await new Promise(resolve => setTimeout(resolve, 300));

  // Mock data
  historicalEncounters.value = [
    {
      id: '1',
      date: '2025-10-15',
      type: 'Regular Checkup',
      notes: 'Routine cleaning performed',
      chartData: []
    },
    {
      id: '2',
      date: '2025-07-20',
      type: 'Follow-up Visit',
      notes: 'Cavity filling on tooth #14',
      chartData: []
    },
    {
      id: '3',
      date: '2025-04-10',
      type: 'Initial Consultation',
      chartData: []
    }
  ];
}

function handleSelectEncounter(encounter: HistoricalEncounter) {
  emit('select-encounter', encounter);
  emit('update:show', false);
}

function handleClose() {
  emit('update:show', false);
}
</script>

<style scoped>
.sheet-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 50;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.sheet-container {
  background: white;
  border-radius: 24px 24px 0 0;
  width: 100%;
  max-width: 640px;
  max-height: 70vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -4px 6px -1px rgba(0, 0, 0, 0.1);
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.sheet-content {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

/* Transition animations */
.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.3s ease;
}

.sheet-enter-active .sheet-container,
.sheet-leave-active .sheet-container {
  transition: transform 0.3s ease;
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.sheet-enter-from .sheet-container,
.sheet-leave-to .sheet-container {
  transform: translateY(100%);
}
</style>
