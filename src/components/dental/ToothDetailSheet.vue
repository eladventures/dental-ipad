<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="show" class="sheet-overlay" @click="handleClose">
        <div class="sheet-container" @click.stop>
          <!-- Header -->
          <div class="sheet-header">
            <h2 class="text-xl font-bold text-gray-900">{{ sheetTitle }}</h2>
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
    <div class="tooth-detail-sheet">
      <!-- Tooth Info -->
      <div class="tooth-info mb-6 text-center">
        <div class="tooth-visual w-24 h-24 rounded-full mx-auto mb-3" :style="{ backgroundColor: getStatusColor(tooth.status) }"></div>
        <h3 class="text-lg font-semibold text-gray-900">{{ tooth.name }}</h3>
        <p class="text-sm text-gray-600 mt-1">Tooth #{{ tooth.number }}</p>
      </div>

      <!-- Surface Selection Grid -->
      <div class="surface-grid mb-6">
        <p class="text-sm font-semibold text-gray-700 mb-4">Select Surface:</p>
        <div class="grid grid-cols-2 gap-4">
          <button
            v-for="surface in surfaces"
            :key="surface.code"
            @click="handleSurfaceSelect(surface.code)"
            class="surface-button h-20 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 hover:border-primary transition-all flex flex-col items-center justify-center"
          >
            <span class="text-2xl font-bold text-gray-800">{{ surface.code }}</span>
            <span class="text-xs text-gray-600 mt-1">{{ surface.name }}</span>
          </button>
        </div>
      </div>

      <!-- Add Note Button -->
      <button
        @click="handleAddNote"
        class="w-full h-20 bg-yellow-50 border-2 border-yellow-400 rounded-lg hover:bg-yellow-100 transition-all flex items-center justify-center gap-2"
      >
        <FileText :size="20" class="text-yellow-700" />
        <span class="font-semibold text-yellow-900">Add Note to Tooth</span>
      </button>
    </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { X, FileText } from 'lucide-vue-next';

interface ToothData {
  number: number;
  name: string;
  status: string;
  surfaces: Record<string, string>;
}

const props = defineProps<{
  show: boolean;
  tooth: ToothData;
}>();

const emit = defineEmits<{
  (e: 'update:show', show: boolean): void;
  (e: 'surface-selected', toothNumber: number, surfaceCode: string): void;
  (e: 'add-note', toothNumber: number): void;
}>();

const sheetTitle = computed(() => `Tooth #${props.tooth.number}`);

const surfaces = [
  { code: 'O', name: 'Occlusal' },
  { code: 'M', name: 'Mesial' },
  { code: 'D', name: 'Distal' },
  { code: 'B', name: 'Buccal' },
  { code: 'L', name: 'Lingual' }
];

const statusColors: Record<string, string> = {
  'Healthy': '#10B981',
  'Watch': '#FFCC5E',
  'Caries': '#F97316',
  'Cavity': '#EF4444',
  'Filling': '#3B82F6',
  'Crown': '#F59E0B',
  'Missing': '#9CA3AF',
  'Implant': '#A855F7'
};

function getStatusColor(status: string): string {
  return statusColors[status] || '#10B981';
}

function handleSurfaceSelect(surfaceCode: string) {
  emit('surface-selected', props.tooth.number, surfaceCode);
}

function handleAddNote() {
  emit('add-note', props.tooth.number);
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

.surface-button {
  min-width: 160px; /* ~60pt touch target */
  min-height: 80px; /* ~60pt touch target */
}
</style>
