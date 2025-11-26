<template>
  <div class="clinical-dashboard p-6 space-y-6">
    <!-- Date/Time Header -->
    <div class="text-center py-4">
      <h1 class="text-4xl font-bold text-gray-900">{{ currentDate }}</h1>
      <p class="text-xl text-gray-600 mt-2">{{ currentTime }}</p>
    </div>

    <!-- Actionable Items -->
    <div class="grid grid-cols-3 gap-4">
      <ActionableCard
        title="Messages"
        :count="unreadMessages"
        icon="MessageSquare"
        @click="router.push('/messages')"
      />
      <ActionableCard
        title="Appointments"
        :count="todayAppointments"
        icon="Calendar"
        @click="router.push('/schedules')"
      />
      <ActionableCard
        title="Pending Plans"
        :count="pendingPlans"
        icon="FileText"
        @click="router.push('/treatment-plans')"
      />
    </div>

    <!-- Clinical Metrics -->
    <div class="grid grid-cols-2 gap-4">
      <MetricCard
        title="Today's Census"
        :value="todayCensus"
        icon="Users"
      />
      <MetricCard
        title="Today's Earnings"
        :value="formatCurrency(todayEarnings)"
        icon="DollarSign"
      />
    </div>

    <!-- Queue Summary with Next Patient Action -->
    <div class="queue-summary-card bg-white rounded-lg shadow p-6">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">Queue Summary</h3>
      <p class="text-2xl font-bold text-gray-900 mb-4">
        {{ queueCount }} {{ queueCount === 1 ? 'patient' : 'patients' }} waiting
      </p>
      <button
        class="btn-next-patient w-full h-touch-lg flex items-center justify-center gap-3 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed active:scale-98 transition-transform"
        @click="serveNextPatient"
        :disabled="queueCount === 0"
      >
        <User :size="24" />
        <span>Next Patient</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { User } from 'lucide-vue-next';
import ActionableCard from './ActionableCard.vue';
import MetricCard from './MetricCard.vue';

const router = useRouter();

// Mock data - will be replaced with actual API calls
const unreadMessages = ref(2);
const todayAppointments = ref(8);
const pendingPlans = ref(3);
const todayCensus = ref(12);
const todayEarnings = ref(45800);
const queueCount = ref(5);

// Date/Time
const currentDate = ref('');
const currentTime = ref('');

let timeInterval: number | undefined;

const updateDateTime = () => {
  const now = new Date();
  currentDate.value = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  currentTime.value = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0
  }).format(amount);
};

const serveNextPatient = () => {
  if (queueCount.value === 0) {
    // Show toast notification
    alert('No patients in queue');
    return;
  }
  // Navigate to next patient encounter
  router.push('/queue');
};

onMounted(() => {
  updateDateTime();
  timeInterval = window.setInterval(updateDateTime, 1000);
});

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval);
  }
});
</script>

<style scoped>
.clinical-dashboard {
  max-width: 1400px;
  margin: 0 auto;
}

.bg-primary {
  background-color: #FFCC5E;
}

.bg-primary-dark {
  background-color: #E6B84D;
}

.hover\:bg-primary-dark:hover:not(:disabled) {
  background-color: #E6B84D;
}

.btn-next-patient {
  min-height: 6.25rem; /* 100pt = h-touch-lg */
}

.active\:scale-98:active:not(:disabled) {
  transform: scale(0.98);
}
</style>
