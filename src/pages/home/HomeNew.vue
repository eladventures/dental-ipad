<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';
import { useCurrentUser } from '@lfh/sdk/auth';
import { useNotificationsTailed } from '@lfh/sdk/notifications';
import { Card } from '@lfh/ui/components/ui/card';
import { Maximize2 } from 'lucide-vue-next';

// Get current user for greeting
const currentUser = useCurrentUser();

// Get notifications count
const { totalUnread } = useNotificationsTailed();

// Time-based greeting
const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
});

// User display name
const userName = computed(() => {
  const user = currentUser.value;
  if (!user) return 'Doctor';
  const name = user.name;
  if (name?.lastName) return `Dr. ${name.lastName}`;
  if (name?.firstName) return name.firstName;
  return user.email?.split('@')[0] || 'Doctor';
});

// Current date/time
const currentDate = computed(() => {
  const now = new Date();
  return now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
});

const currentTime = computed(() => {
  const now = new Date();
  return now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
});

// Dashboard statistics - wired to composables
const messagesCount = computed(() => totalUnread.value || 0);

// These would be wired to real APIs in production
// Using reasonable defaults for mock mode
const appointmentsCount = ref(4);
const pendingPlansCount = ref(3);
const inventoryIssuesCount = ref(2);

// Right sidebar stats
const todaysCensus = ref({
  total: 12,
  newPatients: 3,
  returning: 9,
});

const earnings = ref({
  today: 15000,
  week: 75000,
  month: 320000,
});

const topServices = ref([
  { name: 'Dental Cleaning', count: 15 },
  { name: 'Tooth Extraction', count: 8 },
  { name: 'Root Canal', count: 5 },
]);
</script>

<template>
  <div class="home-dashboard p-4 md:p-6">
    <!-- Main Content Grid -->
    <div class="grid grid-cols-12 gap-6">
      <!-- Left Section - Main Stats -->
      <div class="col-span-12 lg:col-span-8 space-y-6">
        <!-- Greeting Header -->
        <div class="greeting-section">
          <h1 class="text-2xl md:text-3xl font-semibold text-gray-700">
            {{ greeting }}, {{ userName }}!
          </h1>
        </div>

        <!-- Date & Today's Summary Card -->
        <Card class="summary-card p-6 border-2 border-primary/30 bg-white">
          <div class="flex items-start justify-between mb-6">
            <div class="date-info">
              <h2 class="text-2xl font-bold text-primary">{{ currentDate }}</h2>
              <p class="text-lg text-gray-500">{{ currentTime }}</p>
            </div>
            <button class="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <Maximize2 class="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <p class="text-lg text-gray-600 mb-6">For Today, you have:</p>

          <!-- Stats Grid -->
          <div class="stats-list space-y-4">
            <div class="stat-item flex items-center gap-4">
              <span class="stat-number text-4xl font-bold text-primary">{{ messagesCount }}</span>
              <span class="stat-label text-xl text-gray-600">Messages</span>
            </div>
            <div class="stat-item flex items-center gap-4">
              <span class="stat-number text-4xl font-bold text-primary">{{ appointmentsCount }}</span>
              <span class="stat-label text-xl text-gray-600">Appointments</span>
            </div>
            <div class="stat-item flex items-center gap-4">
              <span class="stat-number text-4xl font-bold text-primary">{{ pendingPlansCount }}</span>
              <span class="stat-label text-xl text-gray-600">Pending Plans</span>
            </div>
            <div class="stat-item flex items-center gap-4">
              <span class="stat-number text-4xl font-bold text-primary">{{ inventoryIssuesCount }}</span>
              <span class="stat-label text-xl text-gray-600">Inventory Issues</span>
            </div>
          </div>
        </Card>
      </div>

      <!-- Right Section - Additional Stats -->
      <div class="col-span-12 lg:col-span-4 space-y-4">
        <!-- Today's Census Card -->
        <Card class="stat-card p-4 border-2 border-primary/30 bg-white">
          <h3 class="text-lg font-semibold text-primary mb-3">Today's Census</h3>
          <div class="stat-content bg-gray-100 rounded-lg p-3">
            <div class="flex justify-between items-center">
              <span class="text-gray-600">Total Patients</span>
              <span class="text-2xl font-bold text-gray-700">{{ todaysCensus.total }}</span>
            </div>
            <div class="flex justify-between items-center mt-2 text-sm">
              <span class="text-gray-500">New: {{ todaysCensus.newPatients }}</span>
              <span class="text-gray-500">Returning: {{ todaysCensus.returning }}</span>
            </div>
          </div>
        </Card>

        <!-- Earnings Card -->
        <Card class="stat-card p-4 border-2 border-primary/30 bg-white">
          <h3 class="text-lg font-semibold text-primary mb-3">Earnings</h3>
          <div class="stat-content bg-gray-100 rounded-lg p-3">
            <div class="flex justify-between items-center">
              <span class="text-gray-600">Today</span>
              <span class="text-xl font-bold text-green-600">₱{{ earnings.today.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between items-center mt-2 text-sm">
              <span class="text-gray-500">This Week: ₱{{ earnings.week.toLocaleString() }}</span>
            </div>
          </div>
        </Card>

        <!-- Top Services Card -->
        <Card class="stat-card p-4 border-2 border-primary/30 bg-white">
          <h3 class="text-lg font-semibold text-primary mb-3">Top Services</h3>
          <div class="stat-content bg-gray-100 rounded-lg p-3 space-y-2">
            <div
              v-for="service in topServices"
              :key="service.name"
              class="flex justify-between items-center text-sm"
            >
              <span class="text-gray-600">{{ service.name }}</span>
              <span class="font-medium text-gray-700">{{ service.count }}</span>
            </div>
          </div>
        </Card>

        <!-- Analytics Card -->
        <Card class="stat-card p-4 border-2 border-primary/30 bg-white">
          <h3 class="text-lg font-semibold text-primary mb-3">Analytics</h3>
          <div class="stat-content bg-gray-100 rounded-lg p-3 h-20 flex items-center justify-center">
            <span class="text-gray-400 text-sm">Chart placeholder</span>
          </div>
        </Card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-dashboard {
  /* Dashboard container */
}

.text-primary {
  color: #FFCC5E;
}

.border-primary\/30 {
  border-color: rgba(255, 204, 94, 0.3);
}

/* Stat number styling */
.stat-number {
  min-width: 3rem;
}

/* Card hover effects */
.stat-card {
  transition: all 0.2s ease;
}

.stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* Touch-friendly stats */
.stat-item {
  padding: 0.5rem 0;
  border-radius: 0.5rem;
  transition: background-color 0.2s ease;
}

.stat-item:hover {
  background-color: rgba(255, 204, 94, 0.05);
}
</style>
