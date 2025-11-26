<script setup lang="ts">
/**
 * Surface Detail Modal (Nested Modal)
 * For setting ICDAS, CAST scores and Baseline Status for a specific surface
 * iPad-optimized with large touch targets following dentalemon-5.png mockup
 */
import { ref, watch } from 'vue';
import { X } from 'lucide-vue-next';
import ICDASButtonRow from './ICDASButtonRow.vue';
import CASTButtonRow from './CASTButtonRow.vue';
import BaselineStatusGrid from './BaselineStatusGrid.vue';
import type { SurfaceData, SurfaceName, BaselineStatus } from './types';

const props = defineProps<{
  show: boolean;
  surfaceName: SurfaceName;
  surfaceLabel: string;
  existingData?: SurfaceData;
}>();

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void;
  (e: 'save', data: SurfaceData): void;
}>();

// Form state
const icdas = ref('');
const cast = ref('');
const status = ref<BaselineStatus | undefined>(undefined);

// Reset form when modal opens
watch(() => props.show, (newValue) => {
  if (newValue && props.existingData) {
    icdas.value = props.existingData.icdas || '';
    cast.value = props.existingData.cast || '';
    status.value = props.existingData.status;
  } else if (newValue) {
    icdas.value = '';
    cast.value = '';
    status.value = undefined;
  }
});

function handleClose() {
  emit('update:show', false);
}

function handleSave() {
  const data: SurfaceData = {
    name: props.surfaceName,
    label: props.surfaceLabel,
    icdas: icdas.value,
    cast: cast.value,
    status: status.value,
  };
  emit('save', data);
  handleClose();
}

function handleClear() {
  icdas.value = '';
  cast.value = '';
  status.value = undefined;
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="modal-overlay" @click="handleClose">
        <div class="modal-container" @click.stop>
          <!-- Header -->
          <div class="modal-header">
            <div class="header-content">
              <h2 class="modal-title">{{ surfaceLabel }}</h2>
              <p class="modal-subtitle">Surface Details</p>
            </div>
            <button
              @click="handleClose"
              class="close-btn"
              aria-label="Close"
            >
              <X :size="24" />
            </button>
          </div>

          <!-- Content -->
          <div class="modal-content">
            <!-- ICDAS Score -->
            <div class="section">
              <ICDASButtonRow v-model="icdas" />
            </div>

            <!-- CAST Score -->
            <div class="section">
              <CASTButtonRow v-model="cast" />
            </div>

            <!-- Baseline Status -->
            <div class="section">
              <BaselineStatusGrid v-model="status" />
            </div>
          </div>

          <!-- Footer -->
          <div class="modal-footer">
            <button @click="handleClear" class="btn-secondary">
              Clear
            </button>
            <button @click="handleSave" class="btn-primary">
              Save Surface
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.6);
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-container {
  background: white;
  border-radius: 20px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.header-content {
  flex: 1;
}

.modal-title {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.modal-subtitle {
  font-size: 13px;
  color: #6b7280;
  margin-top: 2px;
}

.close-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  border: none;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.15s;
}

.close-btn:hover {
  background-color: #f3f4f6;
  color: #374151;
}

.close-btn:active {
  transform: scale(0.95);
}

.modal-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px;
}

.section {
  margin-bottom: 24px;
}

.section:last-child {
  margin-bottom: 0;
}

.modal-footer {
  display: flex;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e5e7eb;
}

.btn-secondary,
.btn-primary {
  flex: 1;
  height: 48px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-secondary {
  background-color: #f3f4f6;
  color: #374151;
  border: 1px solid #e5e7eb;
}

.btn-secondary:hover {
  background-color: #e5e7eb;
}

.btn-secondary:active {
  transform: scale(0.98);
}

.btn-primary {
  background-color: #FFCC5E;
  color: #1f2937;
  border: none;
}

.btn-primary:hover {
  background-color: #fbbf24;
}

.btn-primary:active {
  transform: scale(0.98);
}

/* Transition animations */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal-container,
.modal-leave-active .modal-container {
  transition: transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
  transform: scale(0.95) translateY(10px);
}
</style>
