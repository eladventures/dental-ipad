<script setup lang="ts">
/**
 * Interactive Tooth Diagram
 * 5 clickable surface boxes around a tooth representation
 * iPad-optimized with touch-friendly targets
 */
import { computed } from 'vue';
import type { SurfaceData } from './types';
import { getStatusColor } from './constants';

const props = defineProps<{
  surfaces: SurfaceData[];
  toothNumber?: string;
}>();

const emit = defineEmits<{
  (e: 'surfaceClick', surface: SurfaceData): void;
}>();

// Main 5 surfaces for display (excluding cervical surfaces)
const displaySurfaces = computed(() => {
  const mainSurfaces = ['occlusal', 'buccal', 'lingual', 'mesial', 'distal'];
  return mainSurfaces.map(name => {
    const existing = props.surfaces.find(s => s.name === name);
    return existing || { name, label: name.charAt(0).toUpperCase() + name.slice(1), icdas: '', cast: '' } as SurfaceData;
  });
});

function getSurfaceData(name: string): SurfaceData {
  return props.surfaces.find(s => s.name === name) || {
    name: name as any,
    label: name.charAt(0).toUpperCase() + name.slice(1),
    icdas: '',
    cast: ''
  };
}

function handleSurfaceClick(name: string) {
  const surface = getSurfaceData(name);
  emit('surfaceClick', surface);
}

function getSurfaceColor(name: string): string {
  const surface = getSurfaceData(name);
  return getStatusColor(surface.status);
}

function hasSurfaceData(name: string): boolean {
  const surface = getSurfaceData(name);
  return !!(surface.icdas || surface.cast || surface.status);
}
</script>

<template>
  <div class="interactive-tooth-diagram">
    <label class="block text-sm font-semibold text-gray-700 mb-3">
      Tooth Surfaces <span v-if="toothNumber" class="text-gray-400">(#{{ toothNumber }})</span>
    </label>

    <div class="diagram-container">
      <!-- Lingual/Palatal (Top) -->
      <button
        type="button"
        class="surface-box top"
        :class="{ 'has-data': hasSurfaceData('lingual') }"
        :style="{ backgroundColor: getSurfaceColor('lingual') }"
        @click="handleSurfaceClick('lingual')"
      >
        <span class="surface-label">L</span>
        <span class="surface-name">Lingual</span>
      </button>

      <!-- Middle Row -->
      <div class="middle-row">
        <!-- Mesial (Left) -->
        <button
          type="button"
          class="surface-box left"
          :class="{ 'has-data': hasSurfaceData('mesial') }"
          :style="{ backgroundColor: getSurfaceColor('mesial') }"
          @click="handleSurfaceClick('mesial')"
        >
          <span class="surface-label">M</span>
          <span class="surface-name">Mesial</span>
        </button>

        <!-- Occlusal (Center) -->
        <button
          type="button"
          class="surface-box center"
          :class="{ 'has-data': hasSurfaceData('occlusal') }"
          :style="{ backgroundColor: getSurfaceColor('occlusal') }"
          @click="handleSurfaceClick('occlusal')"
        >
          <span class="surface-label">O</span>
          <span class="surface-name">Occlusal</span>
        </button>

        <!-- Distal (Right) -->
        <button
          type="button"
          class="surface-box right"
          :class="{ 'has-data': hasSurfaceData('distal') }"
          :style="{ backgroundColor: getSurfaceColor('distal') }"
          @click="handleSurfaceClick('distal')"
        >
          <span class="surface-label">D</span>
          <span class="surface-name">Distal</span>
        </button>
      </div>

      <!-- Buccal (Bottom) -->
      <button
        type="button"
        class="surface-box bottom"
        :class="{ 'has-data': hasSurfaceData('buccal') }"
        :style="{ backgroundColor: getSurfaceColor('buccal') }"
        @click="handleSurfaceClick('buccal')"
      >
        <span class="surface-label">B</span>
        <span class="surface-name">Buccal</span>
      </button>
    </div>

    <p class="help-text">Tap a surface to set ICDAS/CAST scores</p>
  </div>
</template>

<style scoped>
.interactive-tooth-diagram {
  width: 100%;
}

.diagram-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 16px;
  background: #f9fafb;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
}

.middle-row {
  display: flex;
  gap: 4px;
}

.surface-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 60px;
  min-height: 60px;
  padding: 8px;
  border-radius: 8px;
  border: 2px solid #d1d5db;
  background-color: #e5e7eb;
  cursor: pointer;
  transition: all 0.15s ease;
}

.surface-box.top,
.surface-box.bottom {
  width: 80px;
}

.surface-box.center {
  width: 80px;
  height: 80px;
}

.surface-box:hover {
  border-color: #FFCC5E;
  transform: scale(1.02);
}

.surface-box:active {
  transform: scale(0.98);
}

.surface-box.has-data {
  border-color: #374151;
  border-width: 3px;
}

.surface-label {
  font-size: 18px;
  font-weight: 700;
  color: #374151;
  line-height: 1;
}

.surface-name {
  font-size: 9px;
  color: #6b7280;
  margin-top: 2px;
}

/* Focus states for accessibility */
.surface-box:focus {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}

.help-text {
  text-align: center;
  font-size: 12px;
  color: #9ca3af;
  margin-top: 12px;
}
</style>
