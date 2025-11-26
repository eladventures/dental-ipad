<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="show" class="sheet-overlay" @click="handleClose">
        <div class="sheet-container" @click.stop>
          <!-- Header -->
          <div class="sheet-header">
            <h2 class="text-xl font-bold text-gray-900">Adjust Stock</h2>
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
            <div class="adjustment-form space-y-4">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Product</label>
                <p class="text-gray-900">{{ product.name }}</p>
                <p class="text-sm text-gray-600">SKU: {{ product.sku }}</p>
              </div>

              <!-- Adjustment Type -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Adjustment Type</label>
                <div class="grid grid-cols-2 gap-3">
                  <button
                    @click="formData.type = 'add'"
                    class="h-20 rounded-lg border-2 transition-all flex items-center justify-center"
                    :class="formData.type === 'add' ? 'border-green-600 bg-green-50' : 'border-gray-300 bg-white'"
                  >
                    <span class="font-semibold" :class="formData.type === 'add' ? 'text-green-700' : 'text-gray-700'">Add Stock</span>
                  </button>
                  <button
                    @click="formData.type = 'remove'"
                    class="h-20 rounded-lg border-2 transition-all flex items-center justify-center"
                    :class="formData.type === 'remove' ? 'border-red-600 bg-red-50' : 'border-gray-300 bg-white'"
                  >
                    <span class="font-semibold" :class="formData.type === 'remove' ? 'text-red-700' : 'text-gray-700'">Remove Stock</span>
                  </button>
                </div>
              </div>

              <!-- Quantity -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Quantity <span class="text-red-500">*</span>
                </label>
                <input
                  v-model.number="formData.quantity"
                  type="number"
                  min="1"
                  placeholder="Enter quantity"
                  class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                  :class="{ 'border-red-500': showError && formData.quantity <= 0 }"
                />
                <p v-if="showError && formData.quantity <= 0" class="text-sm text-red-500 mt-1">
                  Quantity is required
                </p>
              </div>

              <!-- Reason -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Reason <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="formData.reason"
                  class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                  :class="{ 'border-red-500': showError && !formData.reason }"
                >
                  <option value="">Select reason</option>
                  <option v-for="reason in reasons" :key="reason" :value="reason">{{ reason }}</option>
                </select>
                <p v-if="showError && !formData.reason" class="text-sm text-red-500 mt-1">
                  Reason is required
                </p>
              </div>

              <!-- Notes -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Notes (Optional)</label>
                <textarea
                  v-model="formData.notes"
                  rows="3"
                  placeholder="Add any additional notes..."
                  class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none transition-colors"
                ></textarea>
              </div>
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
              class="flex-1 h-touch-md bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold transition-colors"
            >
              Save Adjustment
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
  product: any;
}>();

const emit = defineEmits<{
  (e: 'update:show', show: boolean): void;
  (e: 'adjustment-saved'): void;
}>();

const formData = ref({
  type: 'add' as 'add' | 'remove',
  quantity: 0,
  reason: '',
  notes: ''
});

const showError = ref(false);

const reasons = [
  'New Stock Delivery',
  'Return from Patient',
  'Damaged/Expired',
  'Lost/Stolen',
  'Used in Treatment',
  'Inventory Count Correction',
  'Transfer to Another Location',
  'Other'
];

watch(() => props.show, (newValue) => {
  if (newValue) {
    formData.value = {
      type: 'add',
      quantity: 0,
      reason: '',
      notes: ''
    };
    showError.value = false;
  }
});

function handleSave() {
  // Validate
  if (formData.value.quantity <= 0 || !formData.value.reason) {
    showError.value = true;
    return;
  }

  // TODO: Replace with actual API call
  console.log('Saving adjustment:', {
    productId: props.product.id,
    type: formData.value.type,
    quantity: formData.value.quantity,
    reason: formData.value.reason,
    notes: formData.value.notes
  });

  emit('adjustment-saved');
  handleClose();
}

function handleClose() {
  emit('update:show', false);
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
