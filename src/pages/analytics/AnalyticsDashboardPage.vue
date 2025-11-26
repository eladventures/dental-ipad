<template>
  <div class="analytics-page bg-gray-50 min-h-screen">
    <!-- Header -->
    <div class="page-header bg-white border-b border-gray-200 p-6">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <button @click="handleBack" class="back-button p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft :size="24" class="text-gray-700" />
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p class="text-sm text-gray-600 mt-1">Today's performance metrics</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Loading analytics...</p>
    </div>

    <!-- Analytics Content -->
    <div v-else class="analytics-content p-6 max-w-6xl mx-auto space-y-6">
      <!-- Patient Census Card (Story 8.5) -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-start justify-between mb-4">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">Daily Patient Census</h2>
            <p class="text-sm text-gray-600 mt-1">Patients seen today</p>
          </div>
          <Users :size="24" class="text-primary" />
        </div>
        <p class="text-4xl font-bold text-primary">{{ analytics.patientCount }}</p>
        <p class="text-sm text-gray-600 mt-2">
          <span class="text-green-600 font-semibold">+{{ analytics.patientChange }}%</span> vs yesterday
        </p>
      </div>

      <!-- Revenue Summary Card (Story 8.6) -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-start justify-between mb-4">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">Today's Revenue</h2>
            <p class="text-sm text-gray-600 mt-1">Total collected and pending</p>
          </div>
          <DollarSign :size="24" class="text-green-600" />
        </div>
        <div class="space-y-3">
          <div>
            <p class="text-sm text-gray-600">Total Collected</p>
            <p class="text-3xl font-bold text-green-600">₱{{ formatCurrency(analytics.totalCollected) }}</p>
          </div>
          <div class="pt-3 border-t border-gray-200">
            <p class="text-sm text-gray-600">Pending Payments</p>
            <p class="text-xl font-semibold text-orange-600">₱{{ formatCurrency(analytics.pendingPayments) }}</p>
          </div>
        </div>
      </div>

      <!-- Queue Analytics Card (Story 8.7) -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-start justify-between mb-4">
          <div>
            <h2 class="text-lg font-semibold text-gray-900">Queue Analytics</h2>
            <p class="text-sm text-gray-600 mt-1">Wait times and completion rate</p>
          </div>
          <Clock :size="24" class="text-blue-600" />
        </div>
        <div class="space-y-4">
          <div>
            <p class="text-sm text-gray-600">Average Wait Time</p>
            <p class="text-2xl font-bold text-blue-600">{{ analytics.avgWaitTime }} min</p>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm text-gray-600">Completed</p>
              <p class="text-xl font-semibold text-green-600">{{ analytics.completedCount }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-600">Postponed</p>
              <p class="text-xl font-semibold text-orange-600">{{ analytics.postponedCount }}</p>
            </div>
          </div>
          <div class="pt-3 border-t border-gray-200">
            <p class="text-sm text-gray-600">Completion Rate</p>
            <div class="flex items-center gap-2 mt-2">
              <div class="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  class="h-full bg-green-600 rounded-full transition-all"
                  :style="{ width: `${analytics.completionRate}%` }"
                ></div>
              </div>
              <span class="text-sm font-semibold text-gray-900">{{ analytics.completionRate }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, Users, DollarSign, Clock } from 'lucide-vue-next';

const router = useRouter();

interface Analytics {
  patientCount: number;
  patientChange: number;
  totalCollected: number;
  pendingPayments: number;
  avgWaitTime: number;
  completedCount: number;
  postponedCount: number;
  completionRate: number;
}

const loading = ref(true);
const analytics = ref<Analytics>({
  patientCount: 0,
  patientChange: 0,
  totalCollected: 0,
  pendingPayments: 0,
  avgWaitTime: 0,
  completedCount: 0,
  postponedCount: 0,
  completionRate: 0
});

async function loadAnalytics() {
  loading.value = true;
  try {
    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500));

    // Mock data
    analytics.value = {
      patientCount: 42,
      patientChange: 12,
      totalCollected: 28450.00,
      pendingPayments: 5200.00,
      avgWaitTime: 18,
      completedCount: 38,
      postponedCount: 4,
      completionRate: 90
    };
  } catch (error) {
    console.error('Failed to load analytics:', error);
  } finally {
    loading.value = false;
  }
}

function formatCurrency(amount: number): string {
  return amount.toFixed(2);
}

function handleBack() {
  router.back();
}

onMounted(() => {
  loadAnalytics();
});
</script>
