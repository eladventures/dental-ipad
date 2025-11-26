<script setup lang="ts">
/**
 * CAST Button Row
 * 10 large touch-friendly buttons (0-9) for CAST score selection
 * iPad-optimized with 56px minimum touch targets
 */
import { CAST_CODES } from './constants';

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
  <div class="cast-button-row">
    <label class="block text-sm font-semibold text-gray-700 mb-2">
      CAST Score
    </label>
    <div class="button-grid">
      <button
        v-for="code in CAST_CODES"
        :key="code.value"
        type="button"
        :class="[
          'cast-btn',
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
.cast-button-row {
  width: 100%;
}

.button-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
}

.cast-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 56px;
  min-height: 56px;
  padding: 8px 4px;
  border-radius: 12px;
  border: 2px solid #e5e7eb;
  background-color: white;
  cursor: pointer;
  transition: all 0.15s ease;
}

.cast-btn:hover {
  border-color: #FFCC5E;
  background-color: rgba(255, 204, 94, 0.05);
}

.cast-btn:active {
  transform: scale(0.98);
}

.cast-btn.active {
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

.cast-btn.active .btn-value {
  color: #b45309;
}

.btn-label {
  font-size: 9px;
  color: #6b7280;
  margin-top: 2px;
  text-align: center;
  line-height: 1.1;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cast-btn.active .btn-label {
  color: #92400e;
}

/* Focus states for accessibility */
.cast-btn:focus {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}
</style>
