<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="show" class="sheet-overlay" @click="handleClose">
        <div class="sheet-container" @click.stop>
          <!-- Header -->
          <div class="sheet-header">
            <h2 class="text-xl font-bold text-gray-900">Order Lab Test</h2>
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
            <div class="space-y-4">
              <!-- Test Name -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Lab Test Name <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="formData.test"
                  type="text"
                  placeholder="Enter lab test name..."
                  class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                  :class="{ 'border-red-500': showError && !formData.test }"
                  @keyup.enter="handleAdd"
                />
                <p v-if="showError && !formData.test" class="text-sm text-red-500 mt-1">
                  Test name is required
                </p>
              </div>

              <!-- Special Instructions (Optional) -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Special Instructions (Optional)
                </label>
                <textarea
                  v-model="formData.instructions"
                  placeholder="Add any special instructions for the lab..."
                  rows="3"
                  class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none transition-colors"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="sheet-footer">
            <button
              @click="handleClose"
              class="flex-1 h-touch-md px-6 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              @click="handleAdd"
              class="flex-1 h-touch-md px-6 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors"
            >
              Order Test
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

interface Props {
  show: boolean;
}

interface LabOrderData {
  test: string;
  instructions?: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  (e: 'update:show', value: boolean): void;
  (e: 'add', labOrder: LabOrderData): void;
}>();

const formData = ref({
  test: '',
  instructions: ''
});

const showError = ref(false);

// Reset form when sheet is opened
watch(() => props.show, (newValue) => {
  if (newValue) {
    formData.value = {
      test: '',
      instructions: ''
    };
    showError.value = false;
  }
});

function handleClose() {
  emit('update:show', false);
}

function handleAdd() {
  // Validate - test name is required
  if (!formData.value.test.trim()) {
    showError.value = true;
    return;
  }

  // Emit the lab order data
  emit('add', {
    test: formData.value.test.trim(),
    instructions: formData.value.instructions.trim() || undefined
  });

  // Close the sheet
  handleClose();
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
