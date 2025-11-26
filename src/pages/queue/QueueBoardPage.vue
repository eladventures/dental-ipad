<template>
  <div class="queue-board-page bg-gradient-to-br from-primary-light to-white min-h-screen p-8">
    <!-- Header -->
    <div class="board-header text-center mb-8">
      <h1 class="text-5xl font-bold text-gray-900 mb-2">Patient Queue</h1>
      <p class="text-2xl text-gray-600">{{ formattedDate }}</p>
      <div class="flex items-center justify-center gap-6 mt-6">
        <div class="stat-badge bg-white shadow-lg rounded-2xl px-8 py-4">
          <p class="text-lg text-gray-600">Waiting</p>
          <p class="text-4xl font-bold text-primary">{{ queueStats.waiting }}</p>
        </div>
        <div class="stat-badge bg-white shadow-lg rounded-2xl px-8 py-4">
          <p class="text-lg text-gray-600">Serving</p>
          <p class="text-4xl font-bold text-orange-600">{{ queueStats.serving }}</p>
        </div>
      </div>
    </div>

    <!-- Queue List (Auto-scrolling) -->
    <div class="queue-board-list space-y-4">
      <div v-if="!activeQueueItems.length" class="empty-state text-center py-20">
        <Calendar :size="80" class="text-gray-400 mx-auto mb-6" />
        <p class="text-3xl font-semibold text-gray-600">No patients in queue</p>
      </div>

      <div
        v-else
        v-for="item in activeQueueItems"
        :key="item._id"
        class="queue-board-card bg-white rounded-2xl shadow-lg p-8 flex items-center justify-between border-l-8 transition-all"
        :class="getStatusBorderClass(item.status)"
      >
        <!-- Position -->
        <div class="position-badge flex-shrink-0 w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mr-8">
          <p class="text-5xl font-bold text-gray-400">#{{ item.position }}</p>
        </div>

        <!-- Patient Info -->
        <div class="patient-info flex-1 text-left">
          <p class="text-4xl font-bold text-gray-900 mb-2">{{ item.patient.name }}</p>
          <div class="flex items-center gap-6 text-xl text-gray-600">
            <div class="flex items-center gap-2">
              <Clock :size="24" />
              <span>{{ item.appointmentTime }}</span>
            </div>
            <div v-if="item.provider" class="flex items-center gap-2">
              <User :size="24" />
              <span>{{ item.provider }}</span>
            </div>
          </div>
        </div>

        <!-- Status Badge -->
        <div class="status-section flex-shrink-0">
          <span
            class="status-badge-large px-8 py-4 rounded-full text-2xl font-bold"
            :class="getStatusBadgeClass(item.status)"
          >
            {{ item.status }}
          </span>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="board-footer text-center mt-12">
      <p class="text-xl text-gray-500">Last updated: {{ lastUpdateTime }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { Calendar, Clock, User } from 'lucide-vue-next';

interface QueueItem {
  _id: string;
  patient: {
    _id: string;
    name: string;
    patientId: string;
    age: number;
  };
  appointmentTime: string;
  status: 'Waiting' | 'Serving' | 'Completed' | 'Postponed';
  position: number;
  provider?: string;
  service?: string;
}

const queueItems = ref<QueueItem[]>([]);
const lastUpdateTime = ref('');
let pollingInterval: number | null = null;

const formattedDate = computed(() => {
  const now = new Date();
  return now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

const activeQueueItems = computed(() => {
  return queueItems.value.filter(q => q.status !== 'Completed' && q.status !== 'Postponed');
});

const queueStats = computed(() => {
  const waiting = activeQueueItems.value.filter(q => q.status === 'Waiting').length;
  const serving = activeQueueItems.value.filter(q => q.status === 'Serving').length;
  return { waiting, serving };
});

function getStatusBorderClass(status: QueueItem['status']): string {
  switch (status) {
    case 'Waiting':
      return 'border-blue-500';
    case 'Serving':
      return 'border-orange-500';
    default:
      return 'border-gray-300';
  }
}

function getStatusBadgeClass(status: QueueItem['status']): string {
  switch (status) {
    case 'Waiting':
      return 'bg-blue-100 text-blue-700';
    case 'Serving':
      return 'bg-orange-100 text-orange-700';
    default:
      return 'bg-gray-100 text-gray-600';
  }
}

async function fetchQueue() {
  try {
    // TODO: Replace with actual API call
    // const response = await sdk.service('queue').find({ query: { date: today } });

    // Mock queue data
    queueItems.value = [
      {
        _id: 'q1',
        patient: {
          _id: 'p1',
          name: 'Maria Santos',
          patientId: 'PT-2024-001',
          age: 34
        },
        appointmentTime: '09:00 AM',
        status: 'Serving',
        position: 1,
        provider: 'Dr. Cruz'
      },
      {
        _id: 'q2',
        patient: {
          _id: 'p2',
          name: 'Juan Reyes',
          patientId: 'PT-2024-002',
          age: 45
        },
        appointmentTime: '09:30 AM',
        status: 'Waiting',
        position: 2,
        provider: 'Dr. Lim'
      },
      {
        _id: 'q3',
        patient: {
          _id: 'p3',
          name: 'Ana Garcia',
          patientId: 'PT-2024-003',
          age: 28
        },
        appointmentTime: '10:00 AM',
        status: 'Waiting',
        position: 3,
        provider: 'Dr. Cruz'
      }
    ];

    // Update last update time
    const now = new Date();
    lastUpdateTime.value = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch (error) {
    console.error('Failed to fetch queue:', error);
  }
}

function startPolling() {
  pollingInterval = window.setInterval(() => {
    fetchQueue();
  }, 1000);
}

function stopPolling() {
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
}

onMounted(() => {
  fetchQueue();
  startPolling();
});

onUnmounted(() => {
  stopPolling();
});
</script>

<style scoped>
.queue-board-card {
  min-height: 140px;
  animation: fade-in 0.3s ease-in-out;
}

@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.status-badge-large {
  font-size: 1.5rem;
  padding: 1rem 2rem;
}
</style>
