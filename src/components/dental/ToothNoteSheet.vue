<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="show" class="sheet-overlay" @click="handleClose">
        <div class="sheet-container" @click.stop>
          <!-- Header -->
          <div class="sheet-header">
            <h2 class="text-xl font-bold text-gray-900">Add Note</h2>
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
            <div class="note-input">
              <p class="text-sm text-gray-600 mb-2">Tooth #{{ toothNumber }}</p>
              <textarea
                v-model="noteText"
                placeholder="Enter note for this tooth..."
                rows="5"
                class="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none transition-colors"
                style="min-height: 80pt;"
              ></textarea>
            </div>
          </div>

          <!-- Footer -->
          <div class="sheet-footer">
            <button
              @click="handleClose"
              class="flex-1 h-touch-md bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              @click="handleSave"
              :disabled="!noteText.trim()"
              class="flex-1 h-touch-md bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Note
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { X } from 'lucide-vue-next';

const props = defineProps<{
  show: boolean;
  toothNumber: number;
  existingNote?: string;
}>();

const emit = defineEmits<{
  (e: 'update:show', show: boolean): void;
  (e: 'save-note', toothNumber: number, note: string): void;
}>();

const noteText = ref('');

watch(() => props.show, (newValue) => {
  if (newValue) {
    noteText.value = props.existingNote || '';
  }
});

function handleSave() {
  if (noteText.value.trim()) {
    emit('save-note', props.toothNumber, noteText.value.trim());
    handleClose();
  }
}

function handleClose() {
  emit('update:show', false);
  noteText.value = '';
}
</script>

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
