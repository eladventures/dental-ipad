<template>
  <button
    class="actionable-card h-touch-lg bg-white rounded-lg shadow hover:shadow-md transition-shadow p-6 flex flex-col items-center justify-center gap-3 active:scale-98 transition-transform"
    @click="handleClick"
  >
    <component :is="iconComponent" :size="32" class="text-primary" />
    <div class="text-center">
      <h3 class="text-lg font-semibold text-gray-800">{{ title }}</h3>
      <p v-if="count !== undefined" class="text-3xl font-bold text-primary mt-1">
        {{ count }}
      </p>
    </div>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  MessageSquare,
  Calendar,
  FileText,
  type LucideIcon
} from 'lucide-vue-next';

interface Props {
  title: string;
  count?: number;
  icon: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  click: [];
}>();

const iconComponent = computed<LucideIcon>(() => {
  const iconMap: Record<string, LucideIcon> = {
    MessageSquare,
    Calendar,
    FileText
  };
  return iconMap[props.icon] || MessageSquare;
});

const handleClick = () => {
  emit('click');
};
</script>

<style scoped>
.actionable-card {
  cursor: pointer;
  min-height: 6.25rem; /* 100pt = h-touch-lg */
}

.text-primary {
  color: #FFCC5E;
}

.active\:scale-98:active {
  transform: scale(0.98);
}
</style>
