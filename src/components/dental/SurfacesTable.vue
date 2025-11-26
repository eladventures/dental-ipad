<script setup lang="ts">
/**
 * Surfaces Table
 * Table showing Surface | ICDAS | CAST | Status for each surface
 * iPad-optimized with touch-friendly rows
 */
import { computed } from 'vue';
import { ChevronRight } from 'lucide-vue-next';
import type { SurfaceData } from './types';
import { getBaselineStatusById, getStatusColor } from './constants';

const props = defineProps<{
  surfaces: SurfaceData[];
}>();

const emit = defineEmits<{
  (e: 'surfaceClick', surface: SurfaceData): void;
}>();

// Filter to main 5 surfaces
const displaySurfaces = computed(() => {
  const mainSurfaces = ['buccal', 'mesial', 'distal', 'lingual', 'occlusal'];
  return mainSurfaces.map(name => {
    const existing = props.surfaces.find(s => s.name === name);
    return existing || {
      name: name as any,
      label: name.charAt(0).toUpperCase() + name.slice(1),
      icdas: '',
      cast: ''
    } as SurfaceData;
  });
});

function handleRowClick(surface: SurfaceData) {
  emit('surfaceClick', surface);
}

function getStatusLabel(surface: SurfaceData): string {
  if (!surface.status) return '-';
  const option = getBaselineStatusById(surface.status);
  return option?.abbreviation || '-';
}

function hasData(surface: SurfaceData): boolean {
  return !!(surface.icdas || surface.cast || surface.status);
}
</script>

<template>
  <div class="surfaces-table">
    <label class="block text-sm font-semibold text-gray-700 mb-2">
      Surfaces Data
    </label>

    <div class="table-container">
      <table class="w-full">
        <thead>
          <tr>
            <th class="th-surface">Surface</th>
            <th class="th-score">ICDAS</th>
            <th class="th-score">CAST</th>
            <th class="th-status">Status</th>
            <th class="th-action"></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="surface in displaySurfaces"
            :key="surface.name"
            :class="['surface-row', { 'has-data': hasData(surface) }]"
            @click="handleRowClick(surface)"
          >
            <td class="td-surface">
              <div class="surface-indicator" :style="{ backgroundColor: getStatusColor(surface.status) }"></div>
              <span class="surface-name">{{ surface.label }}</span>
            </td>
            <td class="td-score">
              <span :class="{ 'has-value': surface.icdas }">{{ surface.icdas || '-' }}</span>
            </td>
            <td class="td-score">
              <span :class="{ 'has-value': surface.cast }">{{ surface.cast || '-' }}</span>
            </td>
            <td class="td-status">
              <span
                v-if="surface.status"
                class="status-badge"
                :style="{ backgroundColor: getStatusColor(surface.status), color: '#fff' }"
              >
                {{ getStatusLabel(surface) }}
              </span>
              <span v-else class="no-status">-</span>
            </td>
            <td class="td-action">
              <ChevronRight class="w-5 h-5 text-gray-400" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.surfaces-table {
  width: 100%;
}

.table-container {
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  background: white;
}

table {
  border-collapse: collapse;
}

thead {
  background: #f9fafb;
}

th {
  padding: 12px 8px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  color: #6b7280;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.th-surface {
  padding-left: 16px;
  width: 35%;
}

.th-score {
  width: 18%;
  text-align: center;
}

.th-status {
  width: 22%;
  text-align: center;
}

.th-action {
  width: 32px;
}

.surface-row {
  cursor: pointer;
  transition: background-color 0.15s;
}

.surface-row:hover {
  background-color: rgba(255, 204, 94, 0.08);
}

.surface-row:active {
  background-color: rgba(255, 204, 94, 0.15);
}

.surface-row.has-data {
  background-color: rgba(255, 204, 94, 0.04);
}

.surface-row:not(:last-child) td {
  border-bottom: 1px solid #f3f4f6;
}

td {
  padding: 14px 8px;
  font-size: 14px;
  vertical-align: middle;
}

.td-surface {
  padding-left: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.surface-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1px solid rgba(0, 0, 0, 0.1);
}

.surface-name {
  font-weight: 500;
  color: #374151;
}

.td-score {
  text-align: center;
  color: #6b7280;
}

.td-score .has-value {
  font-weight: 600;
  color: #374151;
}

.td-status {
  text-align: center;
}

.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}

.no-status {
  color: #9ca3af;
}

.td-action {
  padding-right: 12px;
}

/* Focus states for accessibility */
.surface-row:focus {
  outline: 2px solid #FFCC5E;
  outline-offset: -2px;
}
</style>
