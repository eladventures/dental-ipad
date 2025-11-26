<script setup lang="ts">
/**
 * ICDAS Button Row
 * 7 large touch-friendly buttons (0-6) for ICDAS score selection
 * iPad-optimized with 56px minimum touch targets
 */
import { ICDAS_CODES } from './constants';

const props = defineProps<{
  modelValue: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

function selectScore(value: string) {
  emit('update:modelValue', value);
}
</script>

<template>
  <div class="icdas-button-row">
    <label class="block text-sm font-semibold text-gray-700 mb-2">
      ICDAS Score
    </label>
    <div class="button-grid">
      <button
        v-for="code in ICDAS_CODES"
        :key="code.value"
        type="button"
        :class="[
          'icdas-btn',
          modelValue === code.value ? 'active' : ''
        ]"
        :title="code.description"
        @click="selectScore(code.value)"
      >
        <span class="btn-value">{{ code.value }}</span>
        <span class="btn-label">{{ code.label }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.icdas-button-row {
  width: 100%;
}

.button-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.icdas-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 56px;
  min-height: 56px;
  padding: 8px 12px;
  border-radius: 12px;
  border: 2px solid #e5e7eb;
  background-color: white;
  cursor: pointer;
  transition: all 0.15s ease;
  flex: 1;
}

.icdas-btn:hover {
  border-color: #FFCC5E;
  background-color: rgba(255, 204, 94, 0.05);
}

.icdas-btn:active {
  transform: scale(0.98);
}

.icdas-btn.active {
  border-color: #FFCC5E;
  background-color: rgba(255, 204, 94, 0.15);
  box-shadow: 0 0 0 2px rgba(255, 204, 94, 0.3);
}

.btn-value {
  font-size: 18px;
  font-weight: 700;
  color: #374151;
  line-height: 1;
}

.icdas-btn.active .btn-value {
  color: #b45309;
}

.btn-label {
  font-size: 10px;
  color: #6b7280;
  margin-top: 2px;
  text-align: center;
  line-height: 1.1;
}

.icdas-btn.active .btn-label {
  color: #92400e;
}

/* Focus states for accessibility */
.icdas-btn:focus {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}
</style>
