<script setup lang="ts">
/**
 * Dental Chart Panel
 * Interactive dental chart with tooth detail modal
 * iPad-optimized using PeriodontalChart from @lfh/ui and custom modal components
 */
import { ref, computed } from 'vue';
import { Loader2, FileHeart, Plus } from 'lucide-vue-next';
import PeriodontalChart from '@lfh/ui/components/emr/dental/PeriodontalChart.vue';
import { ToothDetailModal } from '#/components/dental';
import type { ToothData, DentalNoteRecord, SurfaceData } from '#/components/dental/types';
import { DEFAULT_SURFACES, getToothType, getBaselineStatusById } from '#/components/dental/constants';

const props = defineProps<{
  patientId: string;
  dentalNotes: DentalNoteRecord[];
  loading?: boolean;
  readOnly?: boolean;
}>();

const emit = defineEmits<{
  (e: 'toothSave', data: ToothData): void;
  (e: 'addNote'): void;
}>();

// Modal state
const showToothModal = ref(false);
const selectedTooth = ref<string>('');
const selectedToothType = ref<string>('');
const selectedQuadrant = ref<number>(1);

// Transform dental notes to records format for PeriodontalChart
const chartRecords = computed(() => {
  if (!props.dentalNotes?.length) return [];

  return props.dentalNotes.map(note => ({
    teeth: note.teeth || [],
    surfaces: note.surfaces || [],
    status: note.status,
  }));
});

// Handle tooth click from PeriodontalChart
function handleToothClick(tooth: { tooth: string; toothType: string }) {
  if (props.readOnly) return;

  selectedTooth.value = tooth.tooth;
  selectedToothType.value = tooth.toothType;

  // Determine quadrant from tooth number
  const num = parseInt(tooth.tooth, 10);
  selectedQuadrant.value = Math.floor(num / 10);

  showToothModal.value = true;
}

// Get existing data for selected tooth
const existingToothData = computed<ToothData | undefined>(() => {
  if (!selectedTooth.value) return undefined;

  // Find dental note for this tooth
  const note = props.dentalNotes?.find(n => n.teeth?.includes(selectedTooth.value));
  if (!note) return undefined;

  return {
    tooth: selectedTooth.value,
    toothType: selectedToothType.value as any,
    quadrant: selectedQuadrant.value,
    surfaces: note.surfaces || DEFAULT_SURFACES.map(s => ({ ...s })),
    notes: note.notes,
    procedure: note.service?.id,
    diagnosis: note.diagnosis,
  };
});

// Handle save from tooth modal
function handleToothSave(data: ToothData) {
  emit('toothSave', data);
}

// Recent notes summary
const recentNotes = computed(() => {
  if (!props.dentalNotes?.length) return [];
  return [...props.dentalNotes]
    .filter(n => n.teeth?.length)
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 5);
});

// Get status display for a note
function getNoteStatusDisplay(note: DentalNoteRecord) {
  if (note.status?.abbreviation) return note.status.abbreviation;
  if (note.surfaces?.length && note.surfaces[0].status) {
    const option = getBaselineStatusById(note.surfaces[0].status);
    return option?.abbreviation || 'N/A';
  }
  return 'N/A';
}

function getNoteStatusColor(note: DentalNoteRecord) {
  if (note.status?.colorCoding) return note.status.colorCoding;
  if (note.surfaces?.length && note.surfaces[0].status) {
    const option = getBaselineStatusById(note.surfaces[0].status);
    return option?.colorCoding || '#6b7280';
  }
  return '#6b7280';
}
</script>

<template>
  <div class="dental-chart-panel">
    <!-- Header -->
    <div class="panel-header">
      <div>
        <h2 class="text-lg font-semibold text-gray-900">Dental Chart</h2>
        <p class="text-sm text-gray-500">Tap a tooth to view/edit details</p>
      </div>
      <button
        v-if="!readOnly"
        class="add-btn"
        @click="$emit('addNote')"
      >
        <Plus class="w-5 h-5" />
        <span>Add Note</span>
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <Loader2 class="w-8 h-8 text-primary animate-spin" />
      <p class="text-sm text-gray-500 mt-3">Loading dental chart...</p>
    </div>

    <template v-else>
      <!-- Dental Chart Visualization -->
      <div class="chart-container">
        <PeriodontalChart
          :records="chartRecords"
          :on-tooth-click="handleToothClick"
        />
      </div>

      <!-- Legend -->
      <div class="legend">
        <div class="legend-item">
          <div class="legend-dot" style="background-color: #22c55e;"></div>
          <span>Healthy</span>
        </div>
        <div class="legend-item">
          <div class="legend-dot" style="background-color: #fbbf24;"></div>
          <span>Initial Caries</span>
        </div>
        <div class="legend-item">
          <div class="legend-dot" style="background-color: #ef4444;"></div>
          <span>Cavity</span>
        </div>
        <div class="legend-item">
          <div class="legend-dot" style="background-color: #3b82f6;"></div>
          <span>Restored</span>
        </div>
        <div class="legend-item">
          <div class="legend-dot" style="background-color: #6b7280;"></div>
          <span>Missing</span>
        </div>
      </div>

      <!-- Recent Dental Notes -->
      <div class="recent-notes">
        <h3 class="section-title">Recent Notes</h3>

        <div v-if="recentNotes.length === 0" class="empty-state">
          <FileHeart class="w-10 h-10 text-gray-300" />
          <p class="text-sm text-gray-500 mt-2">No dental notes recorded</p>
        </div>

        <div v-else class="notes-list">
          <div
            v-for="note in recentNotes"
            :key="note.id"
            class="note-card"
          >
            <div class="note-content">
              <div class="note-teeth">
                <span v-for="tooth in note.teeth" :key="tooth" class="tooth-badge">
                  #{{ tooth }}
                </span>
              </div>
              <p v-if="note.notes" class="note-text">{{ note.notes }}</p>
              <p v-if="note.service?.name" class="note-service">{{ note.service.name }}</p>
            </div>
            <span
              class="status-badge"
              :style="{ backgroundColor: getNoteStatusColor(note) }"
            >
              {{ getNoteStatusDisplay(note) }}
            </span>
          </div>
        </div>
      </div>
    </template>

    <!-- Tooth Detail Modal -->
    <ToothDetailModal
      v-model:show="showToothModal"
      :tooth="selectedTooth"
      :tooth-type="selectedToothType"
      :quadrant="selectedQuadrant"
      :existing-data="existingToothData"
      @save="handleToothSave"
    />
  </div>
</template>

<style scoped>
.dental-chart-panel {
  width: 100%;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background-color: #FFCC5E;
  color: #1f2937;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.add-btn:hover {
  background-color: #fbbf24;
}

.add-btn:active {
  transform: scale(0.98);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 0;
}

.chart-container {
  background: white;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 20px;
  margin-bottom: 16px;
  overflow-x: auto;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 12px 16px;
  background: #f9fafb;
  border-radius: 12px;
  margin-bottom: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #6b7280;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.1);
}

.recent-notes {
  margin-top: 8px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 12px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.notes-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.note-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 12px 16px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.note-content {
  flex: 1;
}

.note-teeth {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 4px;
}

.tooth-badge {
  display: inline-block;
  padding: 2px 8px;
  background: #f3f4f6;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #374151;
}

.note-text {
  font-size: 13px;
  color: #6b7280;
  margin-top: 4px;
}

.note-service {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 2px;
}

.status-badge {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  color: white;
  flex-shrink: 0;
  margin-left: 12px;
}

.text-primary {
  color: #FFCC5E;
}
</style>
