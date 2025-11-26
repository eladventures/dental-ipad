<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="show" class="sheet-overlay" @click="handleClose">
        <div class="sheet-container" @click.stop>
          <!-- Header with Breadcrumb -->
          <div class="sheet-header">
            <div class="flex items-center gap-2">
              <button
                @click="handleBack"
                class="text-primary hover:text-primary-dark font-semibold"
              >
                Tooth #{{ toothNumber }}
              </button>
              <span class="text-gray-400">›</span>
              <h2 class="text-xl font-bold text-gray-900">{{ surfaceName }}</h2>
            </div>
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
            <div class="status-picker">
              <p class="text-sm font-semibold text-gray-700 mb-4">Select Status:</p>
              <div class="grid grid-cols-2 gap-4">
                <button
                  v-for="status in statusOptions"
                  :key="status.value"
                  @click="handleStatusSelect(status.value)"
                  class="status-button h-20 rounded-lg transition-all flex flex-col items-center justify-center border-2"
                  :style="{
                    backgroundColor: `${status.color}20`,
                    borderColor: status.color,
                    color: '#1f2937'
                  }"
                >
                  <span class="font-bold text-base">{{ status.label }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { X } from 'lucide-vue-next';

const props = defineProps<{
  show: boolean;
  toothNumber: number;
  surfaceCode: string;
}>();

const emit = defineEmits<{
  (e: 'update:show', show: boolean): void;
  (e: 'status-selected', status: string): void;
  (e: 'back'): void;
}>();

const surfaceNames: Record<string, string> = {
  'O': 'Occlusal',
  'M': 'Mesial',
  'D': 'Distal',
  'B': 'Buccal',
  'L': 'Lingual'
};

const surfaceName = computed(() => surfaceNames[props.surfaceCode] || props.surfaceCode);

const statusOptions = [
  { value: 'Healthy', label: 'Healthy', color: '#10B981' },
  { value: 'Watch', label: 'Watch/Monitor', color: '#FFCC5E' },
  { value: 'Caries', label: 'Caries', color: '#F97316' },
  { value: 'Cavity', label: 'Cavity', color: '#EF4444' },
  { value: 'Filling', label: 'Filling', color: '#3B82F6' },
  { value: 'Crown', label: 'Crown', color: '#F59E0B' },
  { value: 'Missing', label: 'Missing', color: '#9CA3AF' },
  { value: 'Implant', label: 'Implant', color: '#A855F7' }
];

function handleStatusSelect(status: string) {
  emit('status-selected', status);
}

function handleBack() {
  emit('back');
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

.status-button {
  min-width: 280px; /* ~100pt touch target width */
  min-height: 80px; /* ~60pt touch target height */
}
</style>
