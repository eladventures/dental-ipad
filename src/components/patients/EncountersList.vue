<script setup lang="ts">
import { computed } from 'vue';
import {
  Calendar,
  Clock,
  User,
  FileText,
  PlusCircle,
  Loader2,
  CheckCircle,
  AlertCircle,
  PlayCircle,
} from 'lucide-vue-next';
import DocumentCard from './DocumentCard.vue';

const props = defineProps<{
  encounters: any[];
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: 'select', encounter: any): void;
  (e: 'new'): void;
}>();

const sortedEncounters = computed(() => {
  if (!props.encounters) return [];
  return [...props.encounters].sort((a, b) => {
    const dateA = new Date(a.createdAt || a.startedAt);
    const dateB = new Date(b.createdAt || b.startedAt);
    return dateB.getTime() - dateA.getTime();
  });
});

const getStatusConfig = (status: string) => {
  switch (status) {
    case 'completed':
      return { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Completed' };
    case 'in-progress':
      return { icon: PlayCircle, color: 'text-blue-600', bg: 'bg-blue-50', label: 'In Progress' };
    case 'waiting':
      return { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', label: 'Waiting' };
    default:
      return { icon: AlertCircle, color: 'text-gray-600', bg: 'bg-gray-50', label: status };
  }
};

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatTime = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

const getProviderName = (encounter: any) => {
  if (!encounter.provider) return 'Unassigned';
  const name = encounter.provider.name;
  if (typeof name === 'string') return name;
  if (name?.firstName) {
    return `Dr. ${name.firstName} ${name.lastName || ''}`.trim();
  }
  return 'Provider';
};
</script>

<template>
  <div class="encounters-list">
    <!-- Header with New Button -->
    <div class="list-header flex items-center justify-between mb-4">
      <div>
        <h2 class="text-lg font-semibold text-gray-900">Encounters</h2>
        <p class="text-sm text-gray-500">{{ sortedEncounters.length }} total encounters</p>
      </div>
      <button
        class="new-btn flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-xl font-medium transition-colors"
        @click="emit('new')"
      >
        <PlusCircle class="w-4 h-4" />
        New Encounter
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state flex flex-col items-center justify-center py-12">
      <Loader2 class="w-8 h-8 text-primary animate-spin" />
      <p class="text-sm text-gray-500 mt-3">Loading encounters...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="sortedEncounters.length === 0" class="empty-state flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-200">
      <FileText class="w-12 h-12 text-gray-300" />
      <p class="text-gray-600 font-medium mt-3">No encounters yet</p>
      <p class="text-sm text-gray-500 mt-1">Start by creating a new encounter</p>
      <button
        class="mt-4 flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-xl font-medium transition-colors"
        @click="emit('new')"
      >
        <PlusCircle class="w-4 h-4" />
        Create First Encounter
      </button>
    </div>

    <!-- Encounters Grid -->
    <div v-else class="encounters-grid space-y-3">
      <button
        v-for="encounter in sortedEncounters"
        :key="encounter.id"
        class="encounter-card w-full bg-white border border-gray-200 rounded-xl p-4 text-left hover:border-primary/50 hover:shadow-md transition-all active:scale-[0.99]"
        @click="emit('select', encounter)"
      >
        <div class="flex items-start gap-4">
          <!-- Status Icon -->
          <div
            :class="[
              'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center',
              getStatusConfig(encounter.status).bg
            ]"
          >
            <component
              :is="getStatusConfig(encounter.status).icon"
              :class="['w-5 h-5', getStatusConfig(encounter.status).color]"
            />
          </div>

          <!-- Content -->
          <div class="flex-1 min-w-0">
            <!-- Chief Complaint / Title -->
            <h3 class="text-sm font-semibold text-gray-900">
              {{ encounter.chiefComplaint || 'General Encounter' }}
            </h3>

            <!-- Type -->
            <p class="text-xs text-gray-500 mt-0.5 capitalize">
              {{ encounter.type || 'outpatient' }} visit
            </p>

            <!-- Meta Row -->
            <div class="flex items-center gap-4 mt-2 text-xs text-gray-500">
              <!-- Date -->
              <span class="flex items-center gap-1">
                <Calendar class="w-3 h-3" />
                {{ formatDate(encounter.createdAt || encounter.startedAt) }}
              </span>

              <!-- Time -->
              <span v-if="encounter.startedAt" class="flex items-center gap-1">
                <Clock class="w-3 h-3" />
                {{ formatTime(encounter.startedAt) }}
              </span>

              <!-- Provider -->
              <span class="flex items-center gap-1">
                <User class="w-3 h-3" />
                {{ getProviderName(encounter) }}
              </span>
            </div>
          </div>

          <!-- Status Badge -->
          <div
            :class="[
              'flex-shrink-0 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
              getStatusConfig(encounter.status).bg,
              getStatusConfig(encounter.status).color
            ]"
          >
            {{ getStatusConfig(encounter.status).label }}
          </div>
        </div>
      </button>
    </div>
  </div>
</template>

<style scoped>
.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary-dark {
  background-color: #E6B84D;
}

.hover\:bg-primary-dark:hover {
  background-color: #E6B84D;
}

.text-primary {
  color: #FFCC5E;
}

.hover\:border-primary\/50:hover {
  border-color: rgba(255, 204, 94, 0.5);
}

.encounter-card {
  cursor: pointer;
}

.encounter-card:focus {
  outline: none;
}

.encounter-card:focus-visible {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}
</style>
