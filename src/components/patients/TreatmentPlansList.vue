<script setup lang="ts">
/**
 * Treatment Plans List
 * Displays treatment plans with progress indicators and action buttons
 * iPad-optimized with touch-friendly targets
 */
import { computed } from 'vue';
import {
  ClipboardList,
  Calendar,
  DollarSign,
  Loader2,
  CheckCircle,
  Clock,
  XCircle,
  Plus,
} from 'lucide-vue-next';
import type { TreatmentPlanRecord } from '#/composables/treatment-plans';

const props = defineProps<{
  treatmentPlans: TreatmentPlanRecord[];
  loading?: boolean;
  readOnly?: boolean;
}>();

const emit = defineEmits<{
  (e: 'select', plan: TreatmentPlanRecord): void;
  (e: 'create'): void;
}>();

const sortedPlans = computed(() => {
  if (!props.treatmentPlans) return [];
  return [...props.treatmentPlans].sort((a, b) => {
    const dateA = new Date(a.createdAt || 0);
    const dateB = new Date(b.createdAt || 0);
    return dateB.getTime() - dateA.getTime();
  });
});

const formatDate = (date: Date | string | undefined) => {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(amount || 0);
};

const getStatusConfig = (status: string) => {
  switch (status) {
    case 'completed':
      return { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', label: 'Completed' };
    case 'pending':
      return { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', label: 'Pending' };
    case 'in-progress':
      return { icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50', label: 'In Progress' };
    case 'cancelled':
      return { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Cancelled' };
    default:
      return { icon: Clock, color: 'text-gray-600', bg: 'bg-gray-50', label: status };
  }
};

const getPlanProgress = (plan: TreatmentPlanRecord) => {
  if (!plan.items?.length) return { completed: 0, total: 0, percentage: 0 };
  const completed = plan.items.filter(item => item.status === 'completed').length;
  const total = plan.items.length;
  return {
    completed,
    total,
    percentage: Math.round((completed / total) * 100),
  };
};
</script>

<template>
  <div class="treatment-plans-list">
    <!-- Header -->
    <div class="list-header">
      <div>
        <h2 class="text-lg font-semibold text-gray-900">Treatment Plans</h2>
        <p class="text-sm text-gray-500">{{ sortedPlans.length }} total plans</p>
      </div>
      <button
        v-if="!readOnly"
        class="add-btn"
        @click="$emit('create')"
      >
        <Plus class="w-5 h-5" />
        <span>New Plan</span>
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <Loader2 class="w-8 h-8 text-primary animate-spin" />
      <p class="text-sm text-gray-500 mt-3">Loading treatment plans...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="sortedPlans.length === 0" class="empty-state">
      <ClipboardList class="w-12 h-12 text-gray-300" />
      <p class="text-gray-600 font-medium mt-3">No treatment plans</p>
      <p class="text-sm text-gray-500 mt-1">Treatment plans will appear here when created</p>
      <button
        v-if="!readOnly"
        class="empty-add-btn"
        @click="$emit('create')"
      >
        <Plus class="w-4 h-4" />
        <span>Create Treatment Plan</span>
      </button>
    </div>

    <!-- Treatment Plans Grid -->
    <div v-else class="plans-grid">
      <button
        v-for="plan in sortedPlans"
        :key="plan.id"
        class="plan-card"
        @click="emit('select', plan)"
      >
        <div class="plan-content">
          <!-- Icon -->
          <div
            :class="[
              'plan-icon',
              getStatusConfig(plan.status).bg
            ]"
          >
            <ClipboardList :class="['w-5 h-5', getStatusConfig(plan.status).color]" />
          </div>

          <!-- Content -->
          <div class="plan-details">
            <h3 class="plan-title">Treatment Plan</h3>

            <!-- Items Preview -->
            <div v-if="plan.items?.length" class="plan-items-preview">
              {{ plan.items.length }} procedure{{ plan.items.length > 1 ? 's' : '' }}:
              {{ plan.items.slice(0, 2).map(i => i.procedure).join(', ') }}
              <span v-if="plan.items.length > 2">...</span>
            </div>

            <!-- Progress Bar -->
            <div v-if="plan.items?.length" class="progress-section">
              <div class="progress-bar">
                <div
                  class="progress-fill"
                  :style="{ width: `${getPlanProgress(plan).percentage}%` }"
                ></div>
              </div>
              <span class="progress-text">
                {{ getPlanProgress(plan).completed }}/{{ getPlanProgress(plan).total }}
              </span>
            </div>

            <!-- Meta Row -->
            <div class="plan-meta">
              <span class="meta-item">
                <Calendar class="w-3 h-3" />
                {{ formatDate(plan.createdAt) }}
              </span>
              <span class="meta-item meta-cost">
                <DollarSign class="w-3 h-3" />
                {{ formatCurrency(plan.totalCost) }}
              </span>
            </div>
          </div>

          <!-- Status Badge -->
          <div
            :class="[
              'status-badge',
              getStatusConfig(plan.status).bg,
              getStatusConfig(plan.status).color
            ]"
          >
            <component :is="getStatusConfig(plan.status).icon" class="w-3 h-3" />
            {{ getStatusConfig(plan.status).label }}
          </div>
        </div>
      </button>
    </div>
  </div>
</template>

<style scoped>
.treatment-plans-list {
  width: 100%;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background-color: #FFCC5E;
  color: #1f2937;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.add-btn:hover {
  background-color: #fbbf24;
}

.add-btn:active {
  transform: scale(0.98);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  background: white;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
}

.empty-add-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  padding: 12px 20px;
  background: #FFCC5E;
  color: #1f2937;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.empty-add-btn:hover {
  background: #fbbf24;
}

.plans-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.plan-card {
  width: 100%;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 16px;
  text-align: left;
  cursor: pointer;
  transition: all 0.15s;
}

.plan-card:hover {
  border-color: rgba(255, 204, 94, 0.5);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.plan-card:active {
  transform: scale(0.99);
}

.plan-card:focus {
  outline: none;
}

.plan-card:focus-visible {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}

.plan-content {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.plan-icon {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.plan-details {
  flex: 1;
  min-width: 0;
}

.plan-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.plan-items-preview {
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.progress-section {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #22c55e;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 11px;
  font-weight: 500;
  color: #6b7280;
  white-space: nowrap;
}

.plan-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 8px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #6b7280;
}

.meta-cost {
  font-weight: 500;
  color: #374151;
}

.status-badge {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.text-primary {
  color: #FFCC5E;
}
</style>
