<template>
  <button
    @click="handleClick"
    @touchstart="handleTouchStart"
    @touchend="handleTouchEnd"
    :disabled="readonly"
    class="tooth-button w-20 h-20 rounded-lg border-2 transition-all flex flex-col items-center justify-center hover:scale-105 relative"
    :class="[
      isSelected ? 'border-blue-600 bg-blue-100 ring-2 ring-blue-400' : getStatusColorClass(tooth.status),
      readonly ? 'cursor-default' : 'cursor-pointer hover:shadow-md'
    ]"
  >
    <!-- Note Badge -->
    <div v-if="tooth.note" class="absolute top-0 right-0 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center">
      <FileText :size="12" class="text-yellow-900" />
    </div>

    <span class="tooth-number text-xs font-semibold text-gray-700">{{ tooth.number }}</span>
    <div class="tooth-visual w-10 h-10 rounded-full mt-1" :style="{ backgroundColor: getStatusColor(tooth.status) }"></div>
  </button>
</template>

<script setup lang="ts">
import { FileText } from 'lucide-vue-next';

interface ToothData {
  number: number;
  name: string;
  status: string;
  surfaces: Record<string, string>;
  note?: string;
}

const props = defineProps<{
  tooth: ToothData;
  readonly?: boolean;
  isSelected?: boolean;
  multiSelectMode?: boolean;
}>();

const emit = defineEmits<{
  (e: 'select', toothNumber: number): void;
  (e: 'long-press', toothNumber: number): void;
}>();

let longPressTimer: ReturnType<typeof setTimeout> | null = null;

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

function getStatusColorClass(status: string): string {
  const colorClasses: Record<string, string> = {
    'Healthy': 'border-green-500 bg-green-50',
    'Watch': 'border-yellow-500 bg-yellow-50',
    'Caries': 'border-orange-500 bg-orange-50',
    'Cavity': 'border-red-500 bg-red-50',
    'Filling': 'border-blue-500 bg-blue-50',
    'Crown': 'border-yellow-600 bg-yellow-50',
    'Missing': 'border-gray-500 bg-gray-50',
    'Implant': 'border-purple-500 bg-purple-50'
  };
  return colorClasses[status] || 'border-gray-200 bg-white';
}

function handleClick() {
  if (!props.readonly) {
    emit('select', props.tooth.number);
  }
}

function handleTouchStart(event: TouchEvent) {
  if (props.readonly) return;

  // Start long-press timer (500ms)
  longPressTimer = setTimeout(() => {
    emit('long-press', props.tooth.number);
    // Haptic feedback if available
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }
  }, 500);
}

function handleTouchEnd() {
  // Clear the timer if touch ends before long-press threshold
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
}
</script>

<style scoped>
.tooth-button {
  min-width: 80px; /* 80pt touch target */
  min-height: 80px;
}
</style>
