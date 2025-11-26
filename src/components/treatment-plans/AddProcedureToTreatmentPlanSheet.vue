<script setup lang="ts">
/**
 * Add Procedure to Treatment Plan Sheet
 * Quick add a single procedure to an existing treatment plan
 * iPad-optimized bottom sheet
 */
import { ref, watch } from 'vue';
import { X } from 'lucide-vue-next';
import type { TreatmentPlanItem } from '#/composables/treatment-plans';

const props = defineProps<{
  open: boolean;
  plan?: any;
}>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'save', item: TreatmentPlanItem): void;
}>();

// Form state
const procedure = ref('');
const tooth = ref('');
const cost = ref<number>(0);
const notes = ref('');
const showError = ref(false);

// Reset form when sheet opens
watch(() => props.open, (newValue) => {
  if (newValue) {
    procedure.value = '';
    tooth.value = '';
    cost.value = 0;
    notes.value = '';
    showError.value = false;
  }
});

function handleClose() {
  emit('update:open', false);
}

function handleSave() {
  // Validate
  if (!procedure.value.trim()) {
    showError.value = true;
    return;
  }

  emit('save', {
    id: `temp-${Date.now()}`,
    procedure: procedure.value.trim(),
    tooth: tooth.value.trim() || undefined,
    cost: cost.value || 0,
    notes: notes.value.trim() || undefined,
    status: 'pending',
  });

  handleClose();
}
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="open" class="sheet-overlay" @click="handleClose">
        <div class="sheet-container" @click.stop>
          <!-- Header -->
          <div class="sheet-header">
            <h2 class="text-xl font-bold text-gray-900">Add Procedure</h2>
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
            <!-- Procedure Name -->
            <div class="form-group">
              <label class="form-label">
                Procedure Name <span class="text-red-500">*</span>
              </label>
              <input
                v-model="procedure"
                type="text"
                placeholder="e.g., Root Canal, Crown, Extraction"
                class="form-input"
                :class="{ 'input-error': showError && !procedure.trim() }"
                @keyup.enter="handleSave"
              />
              <p v-if="showError && !procedure.trim()" class="error-text">
                Procedure name is required
              </p>
            </div>

            <div class="field-row">
              <!-- Tooth Number -->
              <div class="form-group flex-1">
                <label class="form-label">Tooth # (Optional)</label>
                <input
                  v-model="tooth"
                  type="text"
                  placeholder="e.g., 14"
                  class="form-input"
                />
              </div>

              <!-- Cost -->
              <div class="form-group flex-1">
                <label class="form-label">Cost (PHP)</label>
                <input
                  v-model.number="cost"
                  type="number"
                  min="0"
                  placeholder="0"
                  class="form-input"
                />
              </div>
            </div>

            <!-- Notes -->
            <div class="form-group">
              <label class="form-label">Notes (Optional)</label>
              <textarea
                v-model="notes"
                placeholder="Add any notes about this procedure..."
                rows="2"
                class="form-textarea"
              ></textarea>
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
              class="add-btn"
            >
              Add Procedure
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
  max-height: 70vh;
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

.form-input {
  width: 100%;
  height: 52px;
  padding: 0 16px;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  font-size: 15px;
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
  border-radius: 12px;
  font-size: 15px;
  resize: none;
  transition: all 0.15s;
}

.form-textarea:focus {
  outline: none;
  border-color: #FFCC5E;
  box-shadow: 0 0 0 3px rgba(255, 204, 94, 0.2);
}

.field-row {
  display: flex;
  gap: 12px;
}

.error-text {
  font-size: 13px;
  color: #ef4444;
  margin-top: 4px;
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

.add-btn {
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

.add-btn:hover {
  background: #fbbf24;
}

.add-btn:active {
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
