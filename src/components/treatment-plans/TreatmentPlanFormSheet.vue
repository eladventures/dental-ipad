<script setup lang="ts">
/**
 * Treatment Plan Form Sheet
 * Create or edit a treatment plan
 * iPad-optimized bottom sheet with touch-friendly form inputs
 * Supports both patient-context (from PatientDetailPage) and standalone (with patient selector)
 */
import { ref, computed, watch } from 'vue';
import { X, Plus, Trash2, User, Search } from 'lucide-vue-next';
import type { TreatmentPlanRecord, TreatmentPlanItem } from '#/composables/treatment-plans';
import { MOCK_DATA } from '#/boot/mock-data';

const props = defineProps<{
  open: boolean;
  plan?: TreatmentPlanRecord | null;
  patientId?: string;
  showPatientSelector?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'save', data: { items: TreatmentPlanItem[]; notes: string; patient?: string }): void;
}>();

// Form state
const notes = ref('');
const items = ref<TreatmentPlanItem[]>([]);
const showError = ref(false);
const selectedPatientId = ref('');
const patientSearchQuery = ref('');
const showPatientDropdown = ref(false);

// Get all patients from mock data for patient selector
const allPatients = computed(() => {
  return MOCK_DATA['medical-patients'] || [];
});

// Filter patients by search query
const filteredPatients = computed(() => {
  if (!patientSearchQuery.value) return allPatients.value.slice(0, 10);
  const query = patientSearchQuery.value.toLowerCase();
  return allPatients.value.filter(p =>
    p.name?.full?.toLowerCase().includes(query) ||
    p.name?.firstName?.toLowerCase().includes(query) ||
    p.name?.lastName?.toLowerCase().includes(query)
  ).slice(0, 10);
});

// Get selected patient details
const selectedPatient = computed(() => {
  if (props.patientId) {
    return allPatients.value.find(p => p.id === props.patientId);
  }
  if (selectedPatientId.value) {
    return allPatients.value.find(p => p.id === selectedPatientId.value);
  }
  return null;
});

// Reset form when sheet opens
watch(() => props.open, (newValue) => {
  if (newValue) {
    if (props.plan) {
      // Edit mode - populate with existing data
      notes.value = props.plan.notes || '';
      items.value = (props.plan.items || []).map(item => ({ ...item }));
      selectedPatientId.value = props.plan.patient?.id || '';
    } else {
      // Create mode - start with one empty item
      notes.value = '';
      items.value = [createEmptyItem()];
      selectedPatientId.value = props.patientId || '';
    }
    showError.value = false;
    patientSearchQuery.value = '';
    showPatientDropdown.value = false;
  }
});

const isEditMode = computed(() => !!props.plan?.id);

function createEmptyItem(): TreatmentPlanItem {
  return {
    id: `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    procedure: '',
    tooth: '',
    cost: 0,
    status: 'pending',
    notes: '',
  };
}

function addItem() {
  items.value.push(createEmptyItem());
}

function removeItem(index: number) {
  if (items.value.length > 1) {
    items.value.splice(index, 1);
  }
}

function handleClose() {
  emit('update:open', false);
}

function selectPatient(patient: any) {
  selectedPatientId.value = patient.id;
  patientSearchQuery.value = patient.name?.full || '';
  showPatientDropdown.value = false;
}

function handleSave() {
  // Validate - at least one item with procedure name
  const validItems = items.value.filter(item => item.procedure.trim());

  if (validItems.length === 0) {
    showError.value = true;
    return;
  }

  // Validate patient selection for standalone mode
  const patientToUse = props.patientId || selectedPatientId.value;
  if (props.showPatientSelector && !patientToUse) {
    showError.value = true;
    return;
  }

  emit('save', {
    items: validItems,
    notes: notes.value.trim(),
    patient: patientToUse,
  });

  handleClose();
}

const totalCost = computed(() => {
  return items.value.reduce((sum, item) => sum + (item.cost || 0), 0);
});

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(amount || 0);
};
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="open" class="sheet-overlay" @click="handleClose">
        <div class="sheet-container" @click.stop>
          <!-- Header -->
          <div class="sheet-header">
            <h2 class="text-xl font-bold text-gray-900">
              {{ isEditMode ? 'Edit Treatment Plan' : 'New Treatment Plan' }}
            </h2>
            <button
              @click="handleClose"
              class="h-touch-sm w-touch-sm flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Close"
            >
              <X :size="24" class="text-gray-600" />
            </button>
          </div>

          <!-- Content -->
          <div class="sheet-content">
            <!-- Patient Selector (for standalone mode) -->
            <div v-if="showPatientSelector && !isEditMode" class="form-group">
              <label class="form-label">Patient *</label>
              <div class="patient-selector">
                <div class="search-container">
                  <User class="search-icon-left" />
                  <input
                    v-model="patientSearchQuery"
                    type="text"
                    placeholder="Search for a patient..."
                    class="form-input patient-search"
                    :class="{ 'input-error': showError && !selectedPatientId }"
                    @focus="showPatientDropdown = true"
                    @input="showPatientDropdown = true"
                  />
                  <Search class="search-icon-right" />
                </div>

                <!-- Patient Dropdown -->
                <div v-if="showPatientDropdown && filteredPatients.length > 0" class="patient-dropdown">
                  <button
                    v-for="patient in filteredPatients"
                    :key="patient.id"
                    class="patient-option"
                    :class="{ selected: selectedPatientId === patient.id }"
                    @click="selectPatient(patient)"
                  >
                    <div class="patient-avatar">
                      {{ (patient.name?.firstName?.[0] || 'P').toUpperCase() }}
                    </div>
                    <div class="patient-info">
                      <span class="patient-name">{{ patient.name?.full || 'Unknown' }}</span>
                      <span class="patient-id">{{ patient.patientId || patient.id }}</span>
                    </div>
                  </button>
                </div>

                <!-- Selected Patient Badge -->
                <div v-if="selectedPatient && !showPatientDropdown" class="selected-patient-badge">
                  <User class="w-4 h-4" />
                  <span>{{ selectedPatient.name?.full }}</span>
                </div>
              </div>
              <p v-if="showError && !selectedPatientId" class="error-text">Please select a patient</p>
            </div>

            <!-- Patient Info (for patient-context mode) -->
            <div v-else-if="selectedPatient" class="patient-info-display">
              <User class="w-5 h-5 text-gray-400" />
              <span class="patient-context-name">{{ selectedPatient.name?.full || 'Unknown Patient' }}</span>
            </div>

            <!-- Notes -->
            <div class="form-group">
              <label class="form-label">Notes (Optional)</label>
              <textarea
                v-model="notes"
                placeholder="Add any notes about this treatment plan..."
                rows="2"
                class="form-textarea"
              ></textarea>
            </div>

            <!-- Procedures Section -->
            <div class="procedures-section">
              <div class="section-header">
                <label class="form-label">Procedures</label>
                <button
                  @click="addItem"
                  class="add-btn"
                >
                  <Plus class="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>

              <p v-if="showError && items.filter(i => i.procedure.trim()).length === 0" class="error-text">
                Please add at least one procedure
              </p>

              <div class="items-list">
                <div
                  v-for="(item, index) in items"
                  :key="item.id"
                  class="item-card"
                >
                  <div class="item-header">
                    <span class="item-number">#{{ index + 1 }}</span>
                    <button
                      v-if="items.length > 1"
                      @click="removeItem(index)"
                      class="remove-btn"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </div>

                  <div class="item-fields">
                    <!-- Procedure Name -->
                    <div class="form-group">
                      <label class="form-label-sm">Procedure Name *</label>
                      <input
                        v-model="item.procedure"
                        type="text"
                        placeholder="e.g., Root Canal, Crown, Extraction"
                        class="form-input"
                        :class="{ 'input-error': showError && !item.procedure.trim() }"
                      />
                    </div>

                    <div class="field-row">
                      <!-- Tooth Number -->
                      <div class="form-group flex-1">
                        <label class="form-label-sm">Tooth #</label>
                        <input
                          v-model="item.tooth"
                          type="text"
                          placeholder="e.g., 14"
                          class="form-input"
                        />
                      </div>

                      <!-- Cost -->
                      <div class="form-group flex-1">
                        <label class="form-label-sm">Cost (PHP)</label>
                        <input
                          v-model.number="item.cost"
                          type="number"
                          min="0"
                          placeholder="0"
                          class="form-input"
                        />
                      </div>
                    </div>

                    <!-- Item Notes -->
                    <div class="form-group">
                      <label class="form-label-sm">Notes (Optional)</label>
                      <input
                        v-model="item.notes"
                        type="text"
                        placeholder="Additional notes..."
                        class="form-input"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Total Cost -->
              <div class="total-section">
                <span class="total-label">Total Cost:</span>
                <span class="total-value">{{ formatCurrency(totalCost) }}</span>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="sheet-footer">
            <button
              @click="handleClose"
              class="cancel-btn"
            >
              Cancel
            </button>
            <button
              @click="handleSave"
              class="save-btn"
            >
              {{ isEditMode ? 'Save Changes' : 'Create Plan' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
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
  max-width: 640px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -4px 6px -1px rgba(0, 0, 0, 0.1);
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.sheet-content {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

.sheet-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
}

.form-label-sm {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: #6b7280;
  margin-bottom: 4px;
}

.form-input {
  width: 100%;
  height: 48px;
  padding: 0 16px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  font-size: 14px;
  transition: all 0.15s;
}

.form-input:focus {
  outline: none;
  border-color: #FFCC5E;
  box-shadow: 0 0 0 3px rgba(255, 204, 94, 0.2);
}

.form-input.input-error {
  border-color: #ef4444;
}

.form-textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  font-size: 14px;
  resize: none;
  transition: all 0.15s;
}

.form-textarea:focus {
  outline: none;
  border-color: #FFCC5E;
  box-shadow: 0 0 0 3px rgba(255, 204, 94, 0.2);
}

/* Patient Selector Styles */
.patient-selector {
  position: relative;
}

.search-container {
  position: relative;
}

.search-icon-left {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  color: #9ca3af;
}

.search-icon-right {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  color: #9ca3af;
}

.patient-search {
  padding-left: 44px;
  padding-right: 44px;
}

.patient-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  z-index: 20;
  max-height: 240px;
  overflow-y: auto;
}

.patient-option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s;
}

.patient-option:hover {
  background: #f9fafb;
}

.patient-option.selected {
  background: #fffbeb;
}

.patient-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #FFCC5E;
  color: #1f2937;
  font-weight: 600;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.patient-info {
  display: flex;
  flex-direction: column;
}

.patient-name {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
}

.patient-id {
  font-size: 12px;
  color: #6b7280;
}

.selected-patient-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  padding: 6px 12px;
  background: #f0fdf4;
  color: #166534;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
}

.patient-info-display {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #f9fafb;
  border-radius: 10px;
  margin-bottom: 16px;
}

.patient-context-name {
  font-size: 15px;
  font-weight: 500;
  color: #374151;
}

.procedures-section {
  margin-top: 8px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  background: #f3f4f6;
  color: #374151;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.add-btn:hover {
  background: #e5e7eb;
}

.error-text {
  font-size: 13px;
  color: #ef4444;
  margin-top: 4px;
  margin-bottom: 12px;
}

.items-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.item-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
}

.item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.item-number {
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  background: white;
  padding: 4px 8px;
  border-radius: 6px;
}

.remove-btn {
  padding: 8px;
  border: none;
  background: transparent;
  color: #ef4444;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
}

.remove-btn:hover {
  background: #fef2f2;
}

.item-fields {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item-fields .form-group {
  margin-bottom: 8px;
}

.field-row {
  display: flex;
  gap: 12px;
}

.total-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding: 16px;
  background: #f3f4f6;
  border-radius: 12px;
}

.total-label {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.total-value {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}

.cancel-btn {
  flex: 1;
  height: 52px;
  padding: 0 24px;
  background: #f3f4f6;
  color: #374151;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.cancel-btn:hover {
  background: #e5e7eb;
}

.save-btn {
  flex: 1;
  height: 52px;
  padding: 0 24px;
  background: #FFCC5E;
  color: #1f2937;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.save-btn:hover {
  background: #fbbf24;
}

.save-btn:active {
  transform: scale(0.98);
}

/* Touch targets */
.h-touch-sm {
  min-height: 44px;
}

.w-touch-sm {
  min-width: 44px;
}

/* Transitions */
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
