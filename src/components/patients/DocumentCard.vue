<script setup lang="ts">
import { computed } from 'vue';
import { FileText, Calendar, User, Clock, CheckCircle, AlertCircle, XCircle } from 'lucide-vue-next';

const props = defineProps<{
  title: string;
  date?: string;
  subtitle?: string;
  provider?: string;
  status?: 'completed' | 'pending' | 'cancelled' | 'in-progress';
  type?: 'encounter' | 'prescription' | 'invoice' | 'document';
}>();

const emit = defineEmits<{
  (e: 'click'): void;
}>();

const formattedDate = computed(() => {
  if (!props.date) return '';
  const d = new Date(props.date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
});

const statusConfig = computed(() => {
  switch (props.status) {
    case 'completed':
      return { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Completed' };
    case 'pending':
      return { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', label: 'Pending' };
    case 'cancelled':
      return { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Cancelled' };
    case 'in-progress':
      return { icon: AlertCircle, color: 'text-blue-600', bg: 'bg-blue-50', label: 'In Progress' };
    default:
      return null;
  }
});
</script>

<template>
  <button
    class="document-card w-full bg-white border border-gray-200 rounded-xl p-4 text-left hover:border-primary/50 hover:shadow-md transition-all active:scale-[0.99]"
    @click="emit('click')"
  >
    <div class="flex items-start gap-3">
      <!-- Document Icon -->
      <div class="flex-shrink-0 w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
        <FileText class="w-5 h-5 text-gray-500" />
      </div>

      <!-- Content -->
      <div class="flex-1 min-w-0">
        <!-- Title -->
        <h3 class="text-sm font-semibold text-gray-900 truncate">
          {{ title }}
        </h3>

        <!-- Subtitle -->
        <p v-if="subtitle" class="text-xs text-gray-500 mt-0.5 truncate">
          {{ subtitle }}
        </p>

        <!-- Meta Row -->
        <div class="flex items-center gap-3 mt-2 text-xs text-gray-500">
          <!-- Date -->
          <span v-if="date" class="flex items-center gap-1">
            <Calendar class="w-3 h-3" />
            {{ formattedDate }}
          </span>

          <!-- Provider -->
          <span v-if="provider" class="flex items-center gap-1">
            <User class="w-3 h-3" />
            {{ provider }}
          </span>
        </div>
      </div>

      <!-- Status Badge -->
      <div
        v-if="statusConfig"
        :class="[
          'flex-shrink-0 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
          statusConfig.bg,
          statusConfig.color
        ]"
      >
        <component :is="statusConfig.icon" class="w-3 h-3" />
        {{ statusConfig.label }}
      </div>
    </div>
  </button>
</template>

<style scoped>
.document-card {
  cursor: pointer;
}

.document-card:focus {
  outline: none;
}

.document-card:focus-visible {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}

.hover\:border-primary\/50:hover {
  border-color: rgba(255, 204, 94, 0.5);
}
</style>
