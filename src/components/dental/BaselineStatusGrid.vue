<script setup lang="ts">
/**
 * Baseline Status Grid
 * 3x3 grid of status options following dentalemon-5.png mockup
 * iPad-optimized with 64px height buttons
 */
import { BASELINE_STATUS_OPTIONS } from './constants';
import type { BaselineStatus } from './types';

const props = defineProps<{
  modelValue: BaselineStatus | undefined;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: BaselineStatus): void;
}>();

function selectStatus(status: BaselineStatus) {
  emit('update:modelValue', status);
}
</script>

<template>
  <div class="baseline-status-grid">
    <label class="block text-sm font-semibold text-gray-700 mb-2">
      Baseline Status
    </label>
    <div class="status-grid">
      <button
        v-for="status in BASELINE_STATUS_OPTIONS"
        :key="status.id"
        type="button"
        :class="[
          'status-btn',
          modelValue === status.id ? 'active' : ''
        ]"
        :title="status.description"
        :style="{ '--status-color': status.colorCoding }"
        @click="selectStatus(status.id)"
      >
        <span class="status-indicator" :style="{ backgroundColor: status.colorCoding }"></span>
        <span class="status-label">{{ status.label }}</span>
        <span class="status-abbr">{{ status.abbreviation }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.baseline-status-grid {
  width: 100%;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.status-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 64px;
  padding: 8px;
  border-radius: 12px;
  border: 2px solid #e5e7eb;
  background-color: white;
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;
}

.status-btn:hover {
  border-color: var(--status-color, #FFCC5E);
  background-color: rgba(255, 255, 255, 0.95);
}

.status-btn:active {
  transform: scale(0.98);
}

.status-btn.active {
  border-color: var(--status-color, #FFCC5E);
  background-color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 0 2px var(--status-color, #FFCC5E), inset 0 0 0 1px var(--status-color, #FFCC5E);
}

.status-indicator {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  margin-bottom: 4px;
  border: 2px solid rgba(0, 0, 0, 0.1);
}

.status-label {
  font-size: 11px;
  font-weight: 600;
  color: #374151;
  text-align: center;
  line-height: 1.2;
}

.status-abbr {
  font-size: 9px;
  color: #9ca3af;
  margin-top: 2px;
}

.status-btn.active .status-label {
  color: #1f2937;
}

.status-btn.active .status-abbr {
  color: #6b7280;
}

/* Focus states for accessibility */
.status-btn:focus {
  outline: 2px solid var(--status-color, #FFCC5E);
  outline-offset: 2px;
}
</style>
