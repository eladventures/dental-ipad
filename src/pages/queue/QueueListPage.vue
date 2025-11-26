<template>
  <div class="queue-list-page bg-gray-50 min-h-screen">
    <!-- Page Header -->
    <div class="page-header bg-white border-b border-gray-200 p-6">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Today's Queue</h1>
          <p class="text-sm text-gray-600 mt-1">{{ formattedDate }}</p>
        </div>
        <div class="flex items-center gap-2">
          <div class="stats-badge bg-primary/10 px-4 py-2 rounded-lg">
            <p class="text-sm font-semibold text-primary">{{ queueStats.waiting }} Waiting</p>
          </div>
          <div class="stats-badge bg-orange-100 px-4 py-2 rounded-lg">
            <p class="text-sm font-semibold text-orange-700">{{ queueStats.serving }} Serving</p>
          </div>
          <div class="stats-badge bg-gray-100 px-4 py-2 rounded-lg">
            <p class="text-sm font-semibold text-gray-700">{{ queueStats.postponed }} Postponed</p>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs flex gap-2">
        <button
          @click="activeTab = 'active'"
          :class="[
            'tab-button h-12 px-6 rounded-lg font-semibold transition-colors',
            activeTab === 'active'
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          ]"
        >
          Active Queue
        </button>
        <button
          @click="activeTab = 'postponed'"
          :class="[
            'tab-button h-12 px-6 rounded-lg font-semibold transition-colors',
            activeTab === 'postponed'
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          ]"
        >
          Postponed ({{ queueStats.postponed }})
        </button>
      </div>
    </div>

    <!-- Queue List -->
    <div
      ref="queueListRef"
      class="queue-list p-6 space-y-3"
      @touchstart="handlePullStart"
      @touchmove="handlePullMove"
      @touchend="handlePullEnd"
    >
      <!-- Pull-to-Refresh Indicator -->
      <div
        v-if="pullDistance > 0"
        class="pull-refresh-indicator text-center py-4 transition-opacity"
        :style="{ opacity: Math.min(pullDistance / 80, 1) }"
      >
        <div v-if="isRefreshing" class="flex items-center justify-center gap-2">
          <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
          <p class="text-sm font-semibold text-primary">Refreshing...</p>
        </div>
        <div v-else class="flex items-center justify-center gap-2">
          <ArrowDown :size="20" class="text-primary" />
          <p class="text-sm font-semibold text-primary">
            {{ pullDistance > 80 ? 'Release to refresh' : 'Pull to refresh' }}
          </p>
        </div>
      </div>
      <div v-if="loading" class="text-center py-12">
        <p class="text-gray-500">Loading queue...</p>
      </div>

      <div v-else-if="!displayedItems.length" class="empty-state text-center py-12">
        <Calendar :size="48" class="text-gray-400 mx-auto mb-4" />
        <p class="text-gray-600 font-medium">
          {{ activeTab === 'active' ? 'No patients in queue today' : 'No postponed patients' }}
        </p>
        <p class="text-sm text-gray-500 mt-2">
          {{ activeTab === 'active' ? 'The queue will update as appointments arrive' : 'Postponed patients will appear here' }}
        </p>
      </div>

      <div
        v-else
        v-for="item in displayedItems"
        :key="item._id"
        class="queue-card-wrapper relative overflow-hidden"
        :style="getSwipeTransform(item._id)"
      >
        <!-- Swipe Action Backgrounds -->
        <div class="swipe-action-right absolute inset-0 bg-orange-500 flex items-center justify-start pl-6">
          <div class="flex items-center gap-2 text-white">
            <UserCheck :size="24" />
            <span class="font-semibold text-lg">Serve Patient</span>
          </div>
        </div>
        <div class="swipe-action-left absolute inset-0 bg-gray-400 flex items-center justify-end pr-6">
          <div class="flex items-center gap-2 text-white">
            <Clock :size="24" />
            <span class="font-semibold text-lg">Postpone</span>
          </div>
        </div>

        <!-- Queue Card -->
        <div
          @click="handlePatientClick(item)"
          @touchstart="handleTouchStart($event, item._id)"
          @touchmove="handleTouchMove($event, item._id)"
          @touchend="handleTouchEnd($event, item._id)"
          class="queue-card w-full h-touch-lg bg-white rounded-lg border-l-4 shadow-sm p-4 flex items-center justify-between hover:shadow-md transition-shadow relative cursor-pointer"
          :class="getStatusBorderClass(item.status)"
        >
        <!-- Patient Info -->
        <div class="patient-info text-left flex-1">
          <div class="flex items-center gap-2 mb-1">
            <p class="font-bold text-lg text-gray-900">{{ item.patient.name }}</p>
            <span
              class="status-badge px-2 py-0.5 rounded-full text-xs font-semibold"
              :class="getStatusBadgeClass(item.status)"
            >
              {{ item.status }}
            </span>
          </div>
          <p class="text-sm text-gray-600">
            ID: {{ item.patient.patientId }} • {{ item.patient.age }}yo
          </p>
          <div class="flex items-center gap-3 mt-1 text-xs text-gray-500">
            <div class="flex items-center gap-1">
              <Clock :size="14" />
              <span>{{ item.appointmentTime }}</span>
            </div>
            <div v-if="item.provider" class="flex items-center gap-1">
              <User :size="14" />
              <span>{{ item.provider }}</span>
            </div>
            <div v-if="item.service" class="flex items-center gap-1">
              <FileText :size="14" />
              <span>{{ item.service }}</span>
            </div>
          </div>
        </div>

        <!-- Queue Position & Action Buttons -->
        <div class="queue-actions flex items-center gap-3 ml-4">
          <!-- Reorder Buttons (Active Tab Only) -->
          <div v-if="activeTab === 'active'" class="reorder-buttons flex flex-col gap-1">
            <button
              @click.stop="moveUp(item._id)"
              :disabled="item.position === 1"
              class="reorder-btn w-10 h-10 bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors"
            >
              <ArrowUp :size="20" class="text-gray-700" />
            </button>
            <button
              @click.stop="moveDown(item._id)"
              :disabled="item.position === displayedItems.length"
              class="reorder-btn w-10 h-10 bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors"
            >
              <ArrowDownIcon :size="20" class="text-gray-700" />
            </button>
          </div>

          <div v-if="activeTab === 'active'" class="queue-position flex flex-col items-center justify-center">
            <p class="text-2xl font-bold text-gray-400">#{{ item.position }}</p>
          </div>
          <button
            v-if="item.status === 'Serving'"
            @click.stop="handleCompleteVisit(item._id)"
            class="complete-button h-12 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold text-sm transition-colors flex-shrink-0"
          >
            Complete
          </button>
          <button
            v-if="activeTab === 'postponed'"
            @click.stop="handleRequeue(item._id)"
            class="requeue-button h-12 px-4 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-sm transition-colors flex-shrink-0"
          >
            Requeue
          </button>
        </div>
      </div>
      </div>
    </div>
  </div>

  <!-- Postpone Reason Sheet -->
  <PostponeReasonSheet
    v-model="showPostponeSheet"
    :patient="postponePatient"
    @select="handlePostponeReasonSelected"
  />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { Calendar, Clock, User, FileText, UserCheck, ArrowDown, ArrowUp, ArrowDownIcon } from 'lucide-vue-next';
import PostponeReasonSheet from '#/components/queue/PostponeReasonSheet.vue';

const router = useRouter();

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

const loading = ref(true);
const queueItems = ref<QueueItem[]>([]);
const activeTab = ref<'active' | 'postponed'>('active');

// Pull-to-refresh state
const queueListRef = ref<HTMLElement | null>(null);
const pullDistance = ref(0);
const isRefreshing = ref(false);
const pullStartY = ref(0);
const isPulling = ref(false);

// Real-time update state
let pollingInterval: number | null = null;

// Postpone sheet state
const showPostponeSheet = ref(false);
const postponePatient = ref<QueueItem['patient'] | undefined>();
const postponeItemId = ref<string>('');

// Swipe gesture tracking
interface SwipeState {
  startX: number;
  currentX: number;
  isDragging: boolean;
}
const swipeStates = reactive<Record<string, SwipeState>>({});

const formattedDate = computed(() => {
  const now = new Date();
  return now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

const queueStats = computed(() => {
  const waiting = queueItems.value.filter(q => q.status === 'Waiting').length;
  const serving = queueItems.value.filter(q => q.status === 'Serving').length;
  const postponed = queueItems.value.filter(q => q.status === 'Postponed').length;
  return { waiting, serving, postponed };
});

const displayedItems = computed(() => {
  if (activeTab.value === 'active') {
    return queueItems.value.filter(q => q.status !== 'Postponed' && q.status !== 'Completed');
  } else {
    return queueItems.value.filter(q => q.status === 'Postponed');
  }
});

function getStatusBorderClass(status: QueueItem['status']): string {
  switch (status) {
    case 'Waiting':
      return 'border-blue-500';
    case 'Serving':
      return 'border-orange-500';
    case 'Completed':
      return 'border-green-500';
    case 'Postponed':
      return 'border-gray-400';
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
    case 'Completed':
      return 'bg-green-100 text-green-700';
    case 'Postponed':
      return 'bg-gray-100 text-gray-700';
    default:
      return 'bg-gray-100 text-gray-600';
  }
}

function handlePatientClick(item: QueueItem) {
  // Only navigate if not dragging
  const state = swipeStates[item._id];
  if (state && state.isDragging) {
    return;
  }
  // Navigate to create encounter
  router.push(`/encounters/new?patientId=${item.patient._id}`);
}

// Swipe gesture handlers
function handleTouchStart(event: TouchEvent, itemId: string) {
  const touch = event.touches[0];
  swipeStates[itemId] = {
    startX: touch.clientX,
    currentX: touch.clientX,
    isDragging: false
  };
}

function handleTouchMove(event: TouchEvent, itemId: string) {
  const state = swipeStates[itemId];
  if (!state) return;

  const touch = event.touches[0];
  state.currentX = touch.clientX;
  const delta = state.currentX - state.startX;

  if (Math.abs(delta) > 10) {
    state.isDragging = true;
    event.preventDefault(); // Prevent scrolling while swiping
  }
}

function handleTouchEnd(event: TouchEvent, itemId: string) {
  const state = swipeStates[itemId];
  if (!state) return;

  const delta = state.currentX - state.startX;
  const threshold = 120; // Minimum swipe distance to trigger action

  if (delta > threshold) {
    // Swipe right - Serve patient
    handleServePatient(itemId);
  } else if (delta < -threshold) {
    // Swipe left - Postpone
    handlePostpone(itemId);
  }

  // Reset swipe state
  setTimeout(() => {
    delete swipeStates[itemId];
  }, 300);
}

function getSwipeTransform(itemId: string): { transform: string } {
  const state = swipeStates[itemId];
  if (!state || !state.isDragging) {
    return { transform: 'translateX(0)' };
  }

  const delta = state.currentX - state.startX;
  // Limit swipe distance
  const maxSwipe = 200;
  const clampedDelta = Math.max(-maxSwipe, Math.min(maxSwipe, delta));
  return { transform: `translateX(${clampedDelta}px)` };
}

async function handleServePatient(itemId: string) {
  const item = queueItems.value.find(q => q._id === itemId);
  if (!item || item.status === 'Serving') return;

  try {
    // TODO: Replace with actual API call
    // await sdk.service('queue').patch(itemId, { status: 'Serving' });

    // Update local state
    item.status = 'Serving';
  } catch (error) {
    console.error('Failed to serve patient:', error);
  }
}

function handlePostpone(itemId: string) {
  const item = queueItems.value.find(q => q._id === itemId);
  if (!item) return;

  postponeItemId.value = itemId;
  postponePatient.value = item.patient;
  showPostponeSheet.value = true;
}

async function handlePostponeReasonSelected(reason: string) {
  const itemId = postponeItemId.value;
  const item = queueItems.value.find(q => q._id === itemId);
  if (!item) return;

  try {
    // TODO: Replace with actual API call
    // await sdk.service('queue').patch(itemId, { status: 'Postponed', postponeReason: reason });

    // Update local state
    item.status = 'Postponed';

    console.log(`Patient postponed: ${reason}`);
  } catch (error) {
    console.error('Failed to postpone patient:', error);
  } finally {
    postponeItemId.value = '';
    postponePatient.value = undefined;
  }
}

async function handleCompleteVisit(itemId: string) {
  const item = queueItems.value.find(q => q._id === itemId);
  if (!item) return;

  try {
    // TODO: Replace with actual API call
    // await sdk.service('queue').patch(itemId, { status: 'Completed' });

    // Update local state
    item.status = 'Completed';

    // Remove from queue after short delay for visual feedback
    setTimeout(() => {
      const index = queueItems.value.findIndex(q => q._id === itemId);
      if (index !== -1) {
        queueItems.value.splice(index, 1);
      }
    }, 500);
  } catch (error) {
    console.error('Failed to complete visit:', error);
  }
}

async function handleRequeue(itemId: string) {
  const item = queueItems.value.find(q => q._id === itemId);
  if (!item) return;

  try {
    // TODO: Replace with actual API call
    // await sdk.service('queue').patch(itemId, { status: 'Waiting' });

    // Update local state
    item.status = 'Waiting';

    // Switch to active tab to show requeued patient
    activeTab.value = 'active';
  } catch (error) {
    console.error('Failed to requeue patient:', error);
  }
}

// Manual reordering functions
function moveUp(itemId: string) {
  const index = queueItems.value.findIndex(q => q._id === itemId);
  if (index <= 0) return;

  const item = queueItems.value[index];
  const prevItem = queueItems.value[index - 1];

  // Swap positions
  const tempPosition = item.position;
  item.position = prevItem.position;
  prevItem.position = tempPosition;

  // Re-sort array
  queueItems.value.sort((a, b) => a.position - b.position);

  // TODO: Replace with actual API call
  // await sdk.service('queue').patch(itemId, { position: item.position });
}

function moveDown(itemId: string) {
  const activeItems = displayedItems.value;
  const index = queueItems.value.findIndex(q => q._id === itemId);
  const activeIndex = activeItems.findIndex(q => q._id === itemId);

  if (index === -1 || activeIndex === activeItems.length - 1) return;

  const nextActiveItem = activeItems[activeIndex + 1];
  const nextIndex = queueItems.value.findIndex(q => q._id === nextActiveItem._id);

  if (nextIndex === -1) return;

  const item = queueItems.value[index];
  const nextItem = queueItems.value[nextIndex];

  // Swap positions
  const tempPosition = item.position;
  item.position = nextItem.position;
  nextItem.position = tempPosition;

  // Re-sort array
  queueItems.value.sort((a, b) => a.position - b.position);

  // TODO: Replace with actual API call
  // await sdk.service('queue').patch(itemId, { position: item.position });
}

// Pull-to-refresh handlers
function handlePullStart(event: TouchEvent) {
  if (queueListRef.value && queueListRef.value.scrollTop === 0) {
    pullStartY.value = event.touches[0].clientY;
    isPulling.value = true;
  }
}

function handlePullMove(event: TouchEvent) {
  if (!isPulling.value || isRefreshing.value) return;

  const currentY = event.touches[0].clientY;
  const delta = currentY - pullStartY.value;

  if (delta > 0 && queueListRef.value && queueListRef.value.scrollTop === 0) {
    pullDistance.value = Math.min(delta, 120);
    event.preventDefault();
  }
}

async function handlePullEnd() {
  if (!isPulling.value || isRefreshing.value) return;

  isPulling.value = false;

  if (pullDistance.value > 80) {
    isRefreshing.value = true;
    await fetchQueue();
    isRefreshing.value = false;
  }

  pullDistance.value = 0;
}

async function fetchQueue(silent = false) {
  if (!silent) {
    loading.value = true;
  }
  try {
    // TODO: Replace with actual API call
    // const response = await sdk.service('queue').find({ query: { date: today } });
    if (!silent) {
      await new Promise(resolve => setTimeout(resolve, 800));
    }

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
        status: 'Waiting',
        position: 1,
        provider: 'Dr. Cruz',
        service: 'Cleaning'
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
        status: 'Serving',
        position: 2,
        provider: 'Dr. Lim',
        service: 'Root Canal'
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
        provider: 'Dr. Cruz',
        service: 'Checkup'
      },
      {
        _id: 'q4',
        patient: {
          _id: 'p4',
          name: 'Carlos Mendoza',
          patientId: 'PT-2024-004',
          age: 52
        },
        appointmentTime: '10:30 AM',
        status: 'Waiting',
        position: 4,
        provider: 'Dr. Tan',
        service: 'Extraction'
      },
      {
        _id: 'q5',
        patient: {
          _id: 'p5',
          name: 'Sofia Lopez',
          patientId: 'PT-2024-005',
          age: 19
        },
        appointmentTime: '11:00 AM',
        status: 'Waiting',
        position: 5,
        provider: 'Dr. Cruz',
        service: 'Filling'
      }
    ];
  } catch (error) {
    console.error('Failed to fetch queue:', error);
  } finally {
    if (!silent) {
      loading.value = false;
    }
  }
}

onMounted(() => {
  fetchQueue();
  startPolling();
});

onUnmounted(() => {
  stopPolling();
});

function startPolling() {
  // Poll every 1 second for real-time updates
  pollingInterval = window.setInterval(() => {
    // Silent background update (don't show loading state)
    fetchQueue(true);
  }, 1000);
}

function stopPolling() {
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
  }
}
</script>

<style scoped>
.queue-card {
  min-height: 100px; /* 100pt touch target */
  transition: transform 0.1s ease-out;
}

.queue-card-wrapper {
  position: relative;
  min-height: 100px;
}

.swipe-action-right,
.swipe-action-left {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 0.5rem;
  z-index: 0;
}

.queue-card {
  position: relative;
  z-index: 1;
}

.stats-badge {
  min-height: 36px;
}
</style>
