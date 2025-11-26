<template>
  <div class="audit-logs-page bg-gray-50 min-h-screen">
    <!-- Header -->
    <div class="page-header bg-white border-b border-gray-200 p-6">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <button @click="handleBack" class="back-button p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft :size="24" class="text-gray-700" />
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Audit Logs</h1>
            <p class="text-sm text-gray-600 mt-1">Clinical action history</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <div
            class="h-3 w-3 rounded-full"
            :class="syncStatus.synced ? 'bg-green-500' : 'bg-orange-500'"
          ></div>
          <span class="text-sm font-semibold" :class="syncStatus.synced ? 'text-green-600' : 'text-orange-600'">
            {{ syncStatus.synced ? 'Synced' : 'Syncing...' }}
          </span>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-section bg-white border-b border-gray-200 p-6">
      <div class="flex gap-4">
        <select
          v-model="filters.actionType"
          class="h-12 px-4 bg-gray-50 border border-gray-300 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
        >
          <option value="">All Actions</option>
          <option value="patient_created">Patient Created</option>
          <option value="patient_updated">Patient Updated</option>
          <option value="encounter_started">Encounter Started</option>
          <option value="encounter_completed">Encounter Completed</option>
          <option value="treatment_recorded">Treatment Recorded</option>
          <option value="payment_recorded">Payment Recorded</option>
          <option value="prescription_issued">Prescription Issued</option>
          <option value="stock_adjusted">Stock Adjusted</option>
        </select>

        <select
          v-model="filters.dateRange"
          class="h-12 px-4 bg-gray-50 border border-gray-300 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
        >
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="all">All Time</option>
        </select>

        <button
          @click="handleRefresh"
          class="h-12 px-6 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold transition-colors flex items-center gap-2"
        >
          <RefreshCw :size="20" />
          Refresh
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Loading audit logs...</p>
    </div>

    <!-- Audit Logs List -->
    <div v-else class="logs-content p-6 max-w-6xl mx-auto">
      <div v-if="filteredLogs.length === 0" class="text-center py-12">
        <FileText :size="48" class="text-gray-300 mx-auto mb-4" />
        <p class="text-gray-500">No audit logs found</p>
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="log in filteredLogs"
          :key="log.id"
          class="log-item bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-3 mb-2">
                <component
                  :is="getActionIcon(log.actionType)"
                  :size="20"
                  class="text-primary"
                />
                <h3 class="font-semibold text-gray-900">{{ log.actionLabel }}</h3>
                <span
                  class="px-3 py-1 rounded-full text-xs font-semibold"
                  :class="getStatusClass(log.status)"
                >
                  {{ log.status }}
                </span>
              </div>

              <p class="text-gray-700 mb-2">{{ log.description }}</p>

              <div class="flex items-center gap-6 text-sm text-gray-600">
                <div class="flex items-center gap-2">
                  <User :size="16" />
                  <span>{{ log.userName }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <Clock :size="16" />
                  <span>{{ formatDateTime(log.timestamp) }}</span>
                </div>
                <div v-if="log.patientName" class="flex items-center gap-2">
                  <Users :size="16" />
                  <span>{{ log.patientName }}</span>
                </div>
              </div>

              <!-- Immutability indicator (Story 8.12) -->
              <div class="mt-3 flex items-center gap-2">
                <Lock :size="14" class="text-green-600" />
                <span class="text-xs text-green-600 font-semibold">Immutable Record</span>
              </div>
            </div>

            <!-- Sync status indicator (Story 8.11) -->
            <div class="ml-4">
              <div
                v-if="log.synced"
                class="flex items-center gap-2 text-green-600"
                title="Synced to backend"
              >
                <CloudCheck :size="20" />
              </div>
              <div
                v-else
                class="flex items-center gap-2 text-orange-600"
                title="Pending sync"
              >
                <CloudOff :size="20" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Load More Button -->
      <div v-if="hasMore" class="text-center mt-6">
        <button
          @click="loadMore"
          class="h-12 px-6 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-semibold transition-colors"
        >
          Load More
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  ArrowLeft,
  FileText,
  User,
  Users,
  Clock,
  RefreshCw,
  Lock,
  CloudCheck,
  CloudOff,
  UserPlus,
  Edit,
  Activity,
  CheckCircle,
  FileText as FilePrescription,
  DollarSign,
  Package
} from 'lucide-vue-next';

const router = useRouter();

interface AuditLog {
  id: string;
  actionType: string;
  actionLabel: string;
  description: string;
  userName: string;
  userId: string;
  timestamp: string;
  status: 'success' | 'failed' | 'pending';
  patientName?: string;
  patientId?: string;
  synced: boolean;
}

interface SyncStatus {
  synced: boolean;
  lastSyncTime?: string;
  pendingCount?: number;
}

const loading = ref(true);
const logs = ref<AuditLog[]>([]);
const hasMore = ref(true);
const filters = ref({
  actionType: '',
  dateRange: 'today'
});

const syncStatus = ref<SyncStatus>({
  synced: true,
  lastSyncTime: new Date().toISOString()
});

const filteredLogs = computed(() => {
  let filtered = logs.value;

  if (filters.value.actionType) {
    filtered = filtered.filter(log => log.actionType === filters.value.actionType);
  }

  // TODO: Implement date range filtering
  // This would filter based on filters.value.dateRange

  return filtered;
});

onMounted(() => {
  loadAuditLogs();
  checkSyncStatus();
});

async function loadAuditLogs() {
  loading.value = true;
  try {
    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500));

    // Mock audit log data
    logs.value = [
      {
        id: '1',
        actionType: 'encounter_completed',
        actionLabel: 'Encounter Completed',
        description: 'Dental checkup encounter completed with treatment notes',
        userName: 'Dr. Maria Santos',
        userId: 'user-1',
        timestamp: new Date().toISOString(),
        status: 'success',
        patientName: 'Juan Dela Cruz',
        patientId: 'patient-1',
        synced: true
      },
      {
        id: '2',
        actionType: 'payment_recorded',
        actionLabel: 'Payment Recorded',
        description: 'Cash payment of ₱2,500.00 received for Invoice #INV-2025-001',
        userName: 'Reception Staff',
        userId: 'user-2',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        status: 'success',
        patientName: 'Maria Garcia',
        patientId: 'patient-2',
        synced: true
      },
      {
        id: '3',
        actionType: 'prescription_issued',
        actionLabel: 'Prescription Issued',
        description: 'Prescribed Amoxicillin 500mg, 3x daily for 7 days',
        userName: 'Dr. Maria Santos',
        userId: 'user-1',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        status: 'success',
        patientName: 'Pedro Martinez',
        patientId: 'patient-3',
        synced: true
      },
      {
        id: '4',
        actionType: 'stock_adjusted',
        actionLabel: 'Stock Adjusted',
        description: 'Removed 10 units of Dental Cement - Used in Treatment',
        userName: 'Dr. Maria Santos',
        userId: 'user-1',
        timestamp: new Date(Date.now() - 10800000).toISOString(),
        status: 'success',
        synced: false
      },
      {
        id: '5',
        actionType: 'patient_created',
        actionLabel: 'Patient Created',
        description: 'New patient record created with complete demographics',
        userName: 'Reception Staff',
        userId: 'user-2',
        timestamp: new Date(Date.now() - 14400000).toISOString(),
        status: 'success',
        patientName: 'Ana Lopez',
        patientId: 'patient-4',
        synced: false
      }
    ];

    hasMore.value = false; // For demo purposes
  } catch (error) {
    console.error('Failed to load audit logs:', error);
  } finally {
    loading.value = false;
  }
}

async function checkSyncStatus() {
  // TODO: Replace with actual API call
  try {
    const unsyncedLogs = logs.value.filter(log => !log.synced);
    syncStatus.value = {
      synced: unsyncedLogs.length === 0,
      pendingCount: unsyncedLogs.length,
      lastSyncTime: new Date().toISOString()
    };
  } catch (error) {
    console.error('Failed to check sync status:', error);
  }
}

function getActionIcon(actionType: string) {
  const iconMap: Record<string, any> = {
    patient_created: UserPlus,
    patient_updated: Edit,
    encounter_started: Activity,
    encounter_completed: CheckCircle,
    treatment_recorded: Activity,
    payment_recorded: DollarSign,
    prescription_issued: FilePrescription,
    stock_adjusted: Package
  };
  return iconMap[actionType] || FileText;
}

function getStatusClass(status: string) {
  const classMap: Record<string, string> = {
    success: 'bg-green-100 text-green-700',
    failed: 'bg-red-100 text-red-700',
    pending: 'bg-orange-100 text-orange-700'
  };
  return classMap[status] || 'bg-gray-100 text-gray-700';
}

function formatDateTime(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function handleRefresh() {
  await loadAuditLogs();
  await checkSyncStatus();
}

async function loadMore() {
  // TODO: Implement pagination
  console.log('Loading more logs...');
}

function handleBack() {
  router.back();
}
</script>

<style scoped>
.log-item {
  cursor: default;
}
</style>
