<template>
  <button
    @click="$emit('click')"
    :class="[
      'allergies-banner w-full h-15 px-4 flex items-center gap-3 transition-colors',
      hasAllergies ? 'bg-red-50 hover:bg-red-100' : 'bg-green-50 hover:bg-green-100'
    ]"
  >
    <AlertTriangle v-if="hasAllergies" :size="24" class="text-red-600 flex-shrink-0" />
    <CheckCircle v-else :size="24" class="text-green-600 flex-shrink-0" />

    <div class="text-left flex-1">
      <p v-if="hasAllergies" class="font-semibold text-red-900">
        Allergies: {{ allergiesList }}
      </p>
      <p v-else class="font-medium text-green-900">
        No known allergies
      </p>
    </div>

    <ChevronRight :size="20" class="text-gray-400 flex-shrink-0" />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { AlertTriangle, CheckCircle, ChevronRight } from 'lucide-vue-next';

interface Allergy {
  name: string;
  reaction?: string;
  severity?: 'mild' | 'moderate' | 'severe';
  dateRecorded?: string;
}

interface Props {
  allergies: Allergy[];
}

const props = defineProps<Props>();
defineEmits<{ click: [] }>();

const hasAllergies = computed(() => props.allergies && props.allergies.length > 0);

const allergiesList = computed(() => {
  if (!hasAllergies.value) return '';
  return props.allergies.map(a => a.name).join(', ');
});
</script>

<style scoped>
.h-15 {
  height: 3.75rem; /* 60px */
}
</style>
