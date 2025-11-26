<template>
  <div class="tooth-chart bg-white rounded-lg shadow p-6">
    <!-- Upper Jaw -->
    <div class="upper-jaw mb-8">
      <p class="text-sm font-semibold text-gray-600 mb-4 text-center">Upper Jaw</p>
      <div class="teeth-grid grid grid-cols-16 gap-2">
        <Tooth
          v-for="tooth in upperTeeth"
          :key="tooth.number"
          :tooth="tooth"
          :readonly="readonly"
          :is-selected="isToothSelected(tooth.number)"
          :multi-select-mode="multiSelectMode"
          @select="handleToothSelect"
          @long-press="handleToothLongPress"
        />
      </div>
    </div>

    <!-- Lower Jaw -->
    <div class="lower-jaw">
      <p class="text-sm font-semibold text-gray-600 mb-4 text-center">Lower Jaw</p>
      <div class="teeth-grid grid grid-cols-16 gap-2">
        <Tooth
          v-for="tooth in lowerTeeth"
          :key="tooth.number"
          :tooth="tooth"
          :readonly="readonly"
          :is-selected="isToothSelected(tooth.number)"
          :multi-select-mode="multiSelectMode"
          @select="handleToothSelect"
          @long-press="handleToothLongPress"
        />
      </div>
    </div>

    <!-- Legend -->
    <div class="legend mt-8 pt-6 border-t border-gray-200">
      <p class="text-sm font-semibold text-gray-700 mb-3">Status Legend:</p>
      <div class="grid grid-cols-4 gap-3">
        <div v-for="status in statusLegend" :key="status.value" class="flex items-center gap-2">
          <div class="w-6 h-6 rounded" :style="{ backgroundColor: status.color }"></div>
          <span class="text-sm text-gray-700">{{ status.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import Tooth from './Tooth.vue';

interface ToothData {
  number: number;
  name: string;
  status: string;
  surfaces: Record<string, string>;
}

const props = defineProps<{
  teeth: ToothData[];
  readonly?: boolean;
  selectedTeeth?: number[];
  multiSelectMode?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:teeth', teeth: ToothData[]): void;
  (e: 'tooth-selected', toothNumber: number): void;
  (e: 'tooth-long-press', toothNumber: number): void;
}>();

const upperTeeth = computed(() => props.teeth.slice(0, 16));
const lowerTeeth = computed(() => props.teeth.slice(16, 32));

const statusLegend = [
  { value: 'Healthy', label: 'Healthy', color: '#10B981' },
  { value: 'Watch', label: 'Watch/Monitor', color: '#FFCC5E' },
  { value: 'Caries', label: 'Caries', color: '#F97316' },
  { value: 'Cavity', label: 'Cavity', color: '#EF4444' },
  { value: 'Filling', label: 'Filling', color: '#3B82F6' },
  { value: 'Crown', label: 'Crown', color: '#F59E0B' },
  { value: 'Missing', label: 'Missing', color: '#9CA3AF' },
  { value: 'Implant', label: 'Implant', color: '#A855F7' }
];

function isToothSelected(toothNumber: number): boolean {
  return props.selectedTeeth?.includes(toothNumber) || false;
}

function handleToothSelect(toothNumber: number) {
  emit('tooth-selected', toothNumber);
}

function handleToothLongPress(toothNumber: number) {
  emit('tooth-long-press', toothNumber);
}
</script>

<style scoped>
.teeth-grid {
  display: grid;
  gap: 0.5rem;
}
</style>
