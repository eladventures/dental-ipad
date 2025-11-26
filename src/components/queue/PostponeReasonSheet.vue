<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="postpone-sheet-overlay fixed inset-0 bg-black/50 z-50 flex items-end"
      @click="handleOverlayClick"
    >
      <div
        class="postpone-sheet bg-white rounded-t-2xl w-full max-h-[70vh] overflow-y-auto animate-slide-up"
        @click.stop
      >
        <!-- Sheet Header -->
        <div class="sheet-header sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 class="text-xl font-bold text-gray-900">Postpone Patient</h2>
          <button @click="close" class="close-button p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X :size="24" class="text-gray-600" />
          </button>
        </div>

        <!-- Patient Info -->
        <div v-if="patient" class="patient-info bg-gray-50 p-4 border-b border-gray-200">
          <p class="font-semibold text-gray-900">{{ patient.name }}</p>
          <p class="text-sm text-gray-600">ID: {{ patient.patientId }} • {{ patient.age }}yo</p>
        </div>

        <!-- Reason Selection -->
        <div class="reason-list p-6 space-y-3">
          <p class="text-sm font-semibold text-gray-700 mb-4">Select postpone reason:</p>
          <button
            v-for="reason in postponeReasons"
            :key="reason.value"
            @click="handleSelectReason(reason.value)"
            class="reason-button w-full h-touch-md bg-white border-2 border-gray-200 rounded-lg p-4 flex items-center justify-between hover:border-primary hover:bg-primary/5 transition-all"
          >
            <div class="flex items-center gap-3 text-left">
              <component :is="reason.icon" :size="24" class="text-gray-600 flex-shrink-0" />
              <div>
                <p class="font-semibold text-gray-900">{{ reason.label }}</p>
                <p v-if="reason.description" class="text-sm text-gray-500">{{ reason.description }}</p>
              </div>
            </div>
            <ChevronRight :size="20" class="text-gray-400" />
          </button>

          <!-- Custom Reason Option -->
          <button
            @click="showCustomInput = true"
            class="reason-button w-full h-touch-md bg-white border-2 border-dashed border-gray-300 rounded-lg p-4 flex items-center justify-between hover:border-primary hover:bg-primary/5 transition-all"
          >
            <div class="flex items-center gap-3">
              <MessageSquare :size="24" class="text-gray-600" />
              <p class="font-semibold text-gray-900">Other (specify)</p>
            </div>
            <ChevronRight :size="20" class="text-gray-400" />
          </button>
        </div>

        <!-- Custom Reason Input (appears when "Other" is selected) -->
        <div v-if="showCustomInput" class="custom-reason-input bg-gray-50 border-t border-gray-200 p-6 space-y-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-2">Custom Reason</label>
            <textarea
              v-model="customReason"
              ref="customReasonInput"
              placeholder="Describe the reason for postponing..."
              class="w-full h-32 px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
              autofocus
            ></textarea>
          </div>
          <div class="flex gap-3">
            <button
              @click="showCustomInput = false; customReason = ''"
              class="flex-1 h-touch-md bg-white border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              @click="handleSelectReason(customReason)"
              :disabled="!customReason.trim()"
              class="flex-1 h-touch-md bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from 'vue';
import { X, Clock, AlertCircle, UserX, Calendar, MessageSquare, ChevronRight } from 'lucide-vue-next';

interface Patient {
  _id: string;
  name: string;
  patientId: string;
  age: number;
}

interface PostponeReason {
  value: string;
  label: string;
  description?: string;
  icon: any;
}

const props = defineProps<{
  modelValue: boolean;
  patient?: Patient;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'select', reason: string): void;
}>();

const postponeReasons: PostponeReason[] = [
  {
    value: 'Patient Late',
    label: 'Patient Late',
    description: 'Patient has not arrived on time',
    icon: Clock
  },
  {
    value: 'Emergency Case',
    label: 'Emergency Case',
    description: 'Emergency patient took priority',
    icon: AlertCircle
  },
  {
    value: 'Patient Request',
    label: 'Patient Request',
    description: 'Patient requested to reschedule',
    icon: UserX
  },
  {
    value: 'Doctor Unavailable',
    label: 'Doctor Unavailable',
    description: 'Assigned provider is not available',
    icon: Calendar
  }
];

const showCustomInput = ref(false);
const customReason = ref('');
const customReasonInput = ref<HTMLTextAreaElement | null>(null);

watch(() => props.modelValue, (newValue) => {
  if (!newValue) {
    // Reset state when sheet closes
    showCustomInput.value = false;
    customReason.value = '';
  }
});

watch(showCustomInput, async (newValue) => {
  if (newValue) {
    await nextTick();
    customReasonInput.value?.focus();
  }
});

function close() {
  emit('update:modelValue', false);
}

function handleOverlayClick() {
  close();
}

function handleSelectReason(reason: string) {
  if (!reason.trim()) return;
  emit('select', reason);
  close();
}
</script>

<style scoped>
.animate-slide-up {
  animation: slide-up 0.3s ease-out;
}

@keyframes slide-up {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.postpone-sheet {
  max-height: 70vh;
}

.reason-button {
  min-height: 80px; /* 80pt touch target */
}
</style>
