<script setup lang="ts">
/**
 * Tooth Detail Modal (Primary Modal)
 * Shows tooth-level data with procedure/diagnosis dropdowns, notes,
 * interactive tooth diagram, and surfaces table
 * iPad-optimized following dentalemon-5.png mockup
 */
import { ref, watch, computed } from 'vue';
import { X } from 'lucide-vue-next';
import InteractiveToothDiagram from './InteractiveToothDiagram.vue';
import SurfacesTable from './SurfacesTable.vue';
import SurfaceDetailModal from './SurfaceDetailModal.vue';
import { getQuadrantLabel, DEFAULT_SURFACES } from './constants';
import type { SurfaceData, ToothData, SurfaceName } from './types';

const props = defineProps<{
  show: boolean;
  tooth: string;
  toothType: string;
  quadrant: number;
  existingData?: ToothData;
  procedures?: { id: string; name: string }[];
  diagnoses?: { id: string; name: string; code?: string }[];
}>();

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void;
  (e: 'save', data: ToothData): void;
}>();

// Form state
const procedure = ref('');
const diagnosis = ref('');
const notes = ref('');
const surfaces = ref<SurfaceData[]>([]);

// Nested modal state
const showSurfaceModal = ref(false);
const selectedSurface = ref<SurfaceData | null>(null);

// Computed
const quadrantLabel = computed(() => getQuadrantLabel(props.tooth));

// Reset form when modal opens
watch(() => props.show, (newValue) => {
  if (newValue && props.existingData) {
    procedure.value = props.existingData.procedure || '';
    diagnosis.value = props.existingData.diagnosis || '';
    notes.value = props.existingData.notes || '';
    surfaces.value = [...props.existingData.surfaces];
  } else if (newValue) {
    procedure.value = '';
    diagnosis.value = '';
    notes.value = '';
    surfaces.value = DEFAULT_SURFACES.map(s => ({ ...s }));
  }
});

function handleClose() {
  emit('update:show', false);
}

function handleSave() {
  const data: ToothData = {
    tooth: props.tooth,
    toothType: props.toothType as any,
    quadrant: props.quadrant,
    surfaces: surfaces.value,
    notes: notes.value,
    procedure: procedure.value,
    diagnosis: diagnosis.value,
  };
  emit('save', data);
  handleClose();
}

function handleSurfaceClick(surface: SurfaceData) {
  selectedSurface.value = surface;
  showSurfaceModal.value = true;
}

function handleSurfaceSave(data: SurfaceData) {
  const index = surfaces.value.findIndex(s => s.name === data.name);
  if (index >= 0) {
    surfaces.value[index] = data;
  } else {
    surfaces.value.push(data);
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="show" class="sheet-overlay" @click="handleClose">
        <div class="sheet-container" @click.stop>
          <!-- Header -->
          <div class="sheet-header">
            <div class="header-content">
              <h2 class="sheet-title">{{ quadrantLabel }} - {{ tooth }}</h2>
              <p class="sheet-subtitle">Tooth Details</p>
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
          <div class="sheet-content">
            <!-- Procedure Dropdown -->
            <div class="form-group">
              <label class="form-label">Procedure</label>
              <select v-model="procedure" class="form-select">
                <option value="">Select procedure...</option>
                <option v-for="proc in procedures" :key="proc.id" :value="proc.id">
                  {{ proc.name }}
                </option>
                <option value="extraction">Tooth Extraction</option>
                <option value="filling">Filling/Restoration</option>
                <option value="root-canal">Root Canal Treatment</option>
                <option value="crown">Crown Placement</option>
                <option value="cleaning">Professional Cleaning</option>
                <option value="sealant">Sealant Application</option>
              </select>
            </div>

            <!-- Diagnosis Dropdown -->
            <div class="form-group">
              <label class="form-label">Diagnosis</label>
              <select v-model="diagnosis" class="form-select">
                <option value="">Select diagnosis...</option>
                <option v-for="diag in diagnoses" :key="diag.id" :value="diag.id">
                  {{ diag.code ? `${diag.code} - ` : '' }}{{ diag.name }}
                </option>
                <option value="K02.0">K02.0 - Caries limited to enamel</option>
                <option value="K02.1">K02.1 - Caries of dentin</option>
                <option value="K02.2">K02.2 - Caries of cementum</option>
                <option value="K04.0">K04.0 - Pulpitis</option>
                <option value="K05.0">K05.0 - Acute gingivitis</option>
              </select>
            </div>

            <!-- Notes -->
            <div class="form-group">
              <label class="form-label">Notes</label>
              <textarea
                v-model="notes"
                class="form-textarea"
                placeholder="Add clinical notes..."
                rows="3"
              ></textarea>
            </div>

            <!-- Divider -->
            <div class="divider"></div>

            <!-- Interactive Tooth Diagram -->
            <div class="section">
              <InteractiveToothDiagram
                :surfaces="surfaces"
                :tooth-number="tooth"
                @surface-click="handleSurfaceClick"
              />
            </div>

            <!-- Surfaces Table -->
            <div class="section">
              <SurfacesTable
                :surfaces="surfaces"
                @surface-click="handleSurfaceClick"
              />
            </div>
          </div>

          <!-- Footer -->
          <div class="sheet-footer">
            <button @click="handleClose" class="btn-secondary">
              Cancel
            </button>
            <button @click="handleSave" class="btn-primary">
              Save Tooth Data
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- Nested Surface Detail Modal -->
  <SurfaceDetailModal
    v-model:show="showSurfaceModal"
    :surface-name="selectedSurface?.name || 'buccal'"
    :surface-label="selectedSurface?.label || 'Surface'"
    :existing-data="selectedSurface || undefined"
    @save="handleSurfaceSave"
  />
</template>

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
  max-width: 600px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -4px 6px -1px rgba(0, 0, 0, 0.1);
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.header-content {
  flex: 1;
}

.sheet-title {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.sheet-subtitle {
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

.sheet-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px;
}

.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 6px;
}

.form-select,
.form-textarea {
  width: 100%;
  min-height: 48px;
  padding: 12px 16px;
  border-radius: 12px;
  border: 2px solid #e5e7eb;
  font-size: 15px;
  color: #1f2937;
  background-color: white;
  transition: border-color 0.15s;
}

.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #FFCC5E;
}

.form-textarea {
  resize: none;
}

.divider {
  height: 1px;
  background-color: #e5e7eb;
  margin: 24px 0;
}

.section {
  margin-bottom: 24px;
}

.section:last-child {
  margin-bottom: 0;
}

.sheet-footer {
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
</style>
