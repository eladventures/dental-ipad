<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="show" class="sheet-overlay" @click="handleClose">
        <div class="sheet-container" @click.stop>
          <!-- Header -->
          <div class="sheet-header">
            <h2 class="text-xl font-bold text-gray-900">Add Item</h2>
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
            <div class="add-item-form space-y-4">
              <!-- Item Type -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Item Type</label>
                <div class="grid grid-cols-2 gap-3">
                  <button
                    @click="formData.type = 'service'"
                    class="h-20 rounded-lg border-2 transition-all flex items-center justify-center"
                    :class="formData.type === 'service' ? 'border-primary bg-primary/10' : 'border-gray-300 bg-white'"
                  >
                    <span class="font-semibold">Service</span>
                  </button>
                  <button
                    @click="formData.type = 'product'"
                    class="h-20 rounded-lg border-2 transition-all flex items-center justify-center"
                    :class="formData.type === 'product' ? 'border-primary bg-primary/10' : 'border-gray-300 bg-white'"
                  >
                    <span class="font-semibold">Product</span>
                  </button>
                </div>
              </div>

              <!-- Item Name -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Item Name <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="formData.name"
                  type="text"
                  placeholder="Enter item name..."
                  class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                  :class="{ 'border-red-500': showError && !formData.name }"
                />
                <p v-if="showError && !formData.name" class="text-sm text-red-500 mt-1">
                  Item name is required
                </p>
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
                  class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                  :class="{ 'border-red-500': showError && formData.quantity <= 0 }"
                />
                <p v-if="showError && formData.quantity <= 0" class="text-sm text-red-500 mt-1">
                  Quantity must be at least 1
                </p>
              </div>

              <!-- Price -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Price <span class="text-red-500">*</span>
                </label>
                <input
                  v-model.number="formData.price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  class="w-full h-touch-md px-4 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
                  :class="{ 'border-red-500': showError && formData.price <= 0 }"
                />
                <p v-if="showError && formData.price <= 0" class="text-sm text-red-500 mt-1">
                  Price must be greater than 0
                </p>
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
              @click="handleAdd"
              class="flex-1 h-touch-md bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold transition-colors"
            >
              Add Item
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
}>();

const emit = defineEmits<{
  (e: 'update:show', show: boolean): void;
  (e: 'add-item', item: { name: string; type: 'service' | 'product'; quantity: number; price: number }): void;
}>();

const formData = ref({
  type: 'service' as 'service' | 'product',
  name: '',
  quantity: 1,
  price: 0
});

const showError = ref(false);

watch(() => props.show, (newValue) => {
  if (newValue) {
    formData.value = {
      type: 'service',
      name: '',
      quantity: 1,
      price: 0
    };
    showError.value = false;
  }
});

function handleAdd() {
  // Validate
  if (!formData.value.name.trim() || formData.value.quantity <= 0 || formData.value.price <= 0) {
    showError.value = true;
    return;
  }

  // Emit the item data
  emit('add-item', {
    name: formData.value.name.trim(),
    type: formData.value.type,
    quantity: formData.value.quantity,
    price: formData.value.price
  });

  // Close the sheet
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
