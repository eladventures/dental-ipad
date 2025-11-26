<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="show" class="sheet-overlay" @click="close">
        <div class="sheet-container" @click.stop>
          <div class="sheet-header border-b border-gray-200 p-4">
            <h2 class="text-xl font-bold text-gray-900">Switch Clinic</h2>
            <button @click="close" class="close-btn h-touch-sm w-touch-sm flex items-center justify-center">
              <X :size="24" class="text-gray-600" />
            </button>
          </div>

          <div class="sheet-content p-4 overflow-y-auto">
            <div class="clinic-list space-y-3">
              <button
                v-for="clinic in clinics"
                :key="clinic.id"
                @click="handleSelect(clinic.id)"
                :class="[
                  'clinic-card w-full h-touch-lg bg-white border-2 rounded-lg p-4 flex items-center justify-between transition-all',
                  currentClinicId === clinic.id
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                ]"
              >
                <div class="text-left">
                  <p class="font-semibold text-gray-900 text-lg">{{ clinic.name }}</p>
                  <p class="text-sm text-gray-600">{{ clinic.address || 'No address' }}</p>
                </div>
                <CheckCircle
                  v-if="currentClinicId === clinic.id"
                  :size="28"
                  class="text-primary flex-shrink-0"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { X, CheckCircle } from 'lucide-vue-next';

interface Clinic {
  id: string;
  name: string;
  address?: string;
}

interface Props {
  show: boolean;
  clinics: Clinic[];
  currentClinicId?: string;
}

interface Emits {
  (e: 'update:show', value: boolean): void;
  (e: 'switch', clinicId: string): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const close = () => {
  emit('update:show', false);
};

const handleSelect = (clinicId: string) => {
  if (clinicId !== props.currentClinicId) {
    emit('switch', clinicId);
  }
  close();
};
</script>

<style scoped>
.sheet-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 9999;
}

.sheet-container {
  background: white;
  width: 100%;
  max-height: 70vh;
  border-radius: 1rem 1rem 0 0;
  display: flex;
  flex-direction: column;
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.sheet-content {
  flex: 1;
  overflow-y: auto;
}

.close-btn {
  border-radius: 0.5rem;
  transition: background-color 150ms;
}

.close-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

/* Slide up animation */
.sheet-enter-active,
.sheet-leave-active {
  transition: all 300ms ease;
}

.sheet-enter-active .sheet-container,
.sheet-leave-active .sheet-container {
  transition: transform 300ms ease;
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.sheet-enter-from .sheet-container,
.sheet-leave-to .sheet-container {
  transform: translateY(100%);
}

.border-primary {
  border-color: #FFCC5E;
}

.bg-primary\/5 {
  background-color: rgba(255, 204, 94, 0.05);
}

.text-primary {
  color: #FFCC5E;
}
</style>
