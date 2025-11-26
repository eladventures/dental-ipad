<template>
  <div class="metric-card h-touch-lg bg-white rounded-lg shadow p-6 flex items-center gap-4">
    <div class="icon-wrapper flex-shrink-0 w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
      <component :is="iconComponent" :size="32" class="text-primary" />
    </div>
    <div class="flex-1">
      <h3 class="text-sm font-medium text-gray-600 uppercase tracking-wide">{{ title }}</h3>
      <p class="text-3xl font-bold text-gray-900 mt-1">{{ displayValue }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  Users,
  DollarSign,
  Activity,
  TrendingUp,
  type LucideIcon
} from 'lucide-vue-next';

interface Props {
  title: string;
  value: string | number;
  icon: string;
}

const props = defineProps<Props>();

const iconComponent = computed<LucideIcon>(() => {
  const iconMap: Record<string, LucideIcon> = {
    Users,
    DollarSign,
    Activity,
    TrendingUp
  };
  return iconMap[props.icon] || Activity;
});

const displayValue = computed(() => {
  if (typeof props.value === 'number') {
    return props.value.toLocaleString();
  }
  return props.value;
});
</script>

<style scoped>
.metric-card {
  min-height: 6.25rem; /* 100pt = h-touch-lg */
}

.text-primary {
  color: #FFCC5E;
}

.bg-primary\/10 {
  background-color: rgba(255, 204, 94, 0.1);
}
</style>
