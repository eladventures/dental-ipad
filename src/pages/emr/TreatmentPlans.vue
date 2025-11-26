<script setup lang="ts">
/**
 * Standalone Treatment Plans Page
 * Shows ALL treatment plans across all patients with filtering and CRUD
 */
import { ref, computed } from 'vue';
import {
  ClipboardList,
  Plus,
  Search,
  Calendar,
  DollarSign,
  Loader2,
  CheckCircle,
  Clock,
  XCircle,
  User,
} from 'lucide-vue-next';
import {
  TreatmentPlanDetailSheet,
  TreatmentPlanFormSheet,
  AddProcedureToTreatmentPlanSheet,
} from '#/components/treatment-plans';
import type { TreatmentPlanRecord, TreatmentPlanItem } from '#/composables/treatment-plans';
import {
  useTreatmentPlans,
  useCreateTreatmentPlan,
  useUpdateTreatmentPlan,
  useDeleteTreatmentPlan,
  useUpdateProcedureStatus,
  useRemoveProcedureFromTreatmentPlan,
  useAddProcedureToTreatmentPlan,
} from '#/composables/treatment-plans';

// Filter state
const activeStatus = ref<string>('all');
const searchQuery = ref('');

// Sheet state
const showDetailSheet = ref(false);
const showFormSheet = ref(false);
const showAddProcedureSheet = ref(false);
const selectedPlan = ref<TreatmentPlanRecord | null>(null);
const editingPlan = ref<TreatmentPlanRecord | null>(null);

// Load ALL treatment plans (no patient filter)
const { data: treatmentPlansData, isLoading } = useTreatmentPlans();

const allPlans = computed(() => {
  return (treatmentPlansData.value?.data || []) as TreatmentPlanRecord[];
});

// Filter by status and search
const filteredPlans = computed(() => {
  let plans = allPlans.value;

  // Filter by status
  if (activeStatus.value !== 'all') {
    plans = plans.filter(p => p.status === activeStatus.value);
  }

  // Filter by search (patient name or procedure)
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    plans = plans.filter(p =>
      p.patient?.name?.full?.toLowerCase().includes(query) ||
      p.patient?.name?.firstName?.toLowerCase().includes(query) ||
      p.patient?.name?.lastName?.toLowerCase().includes(query) ||
      p.items?.some(i => i.procedure.toLowerCase().includes(query))
    );
  }

  return plans;
});

// Status tabs with counts
const statusTabs = computed(() => [
  { id: 'all', label: 'All Plans', count: allPlans.value.length },
  { id: 'pending', label: 'Pending', count: allPlans.value.filter(p => p.status === 'pending').length },
  { id: 'in-progress', label: 'In Progress', count: allPlans.value.filter(p => p.status === 'in-progress').length },
  { id: 'completed', label: 'Completed', count: allPlans.value.filter(p => p.status === 'completed').length },
]);

// Composables for CRUD
const { create: createPlan } = useCreateTreatmentPlan();
const { update: updatePlan } = useUpdateTreatmentPlan();
const { remove: deletePlan } = useDeleteTreatmentPlan();
const { updateStatus: updateItemStatus } = useUpdateProcedureStatus();
const { removeProcedure } = useRemoveProcedureFromTreatmentPlan();
const { addProcedure } = useAddProcedureToTreatmentPlan();

// Format helpers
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

// Event handlers
function handleSelectPlan(plan: TreatmentPlanRecord) {
  selectedPlan.value = plan;
  showDetailSheet.value = true;
}

function handleCreatePlan() {
  editingPlan.value = null;
  showFormSheet.value = true;
}

function handleEditPlan(plan: TreatmentPlanRecord) {
  editingPlan.value = plan;
  showDetailSheet.value = false;
  showFormSheet.value = true;
}

async function handleDeletePlan(plan: TreatmentPlanRecord) {
  if (confirm('Are you sure you want to delete this treatment plan?')) {
    await deletePlan(plan.id);
    showDetailSheet.value = false;
    selectedPlan.value = null;
  }
}

async function handleSavePlan(data: { items: TreatmentPlanItem[]; notes?: string; patient?: string }) {
  if (editingPlan.value) {
    await updatePlan(editingPlan.value.id, {
      items: data.items,
      notes: data.notes,
    });
  } else if (data.patient) {
    await createPlan({
      patient: data.patient,
      items: data.items,
      notes: data.notes,
    });
  }
  showFormSheet.value = false;
  editingPlan.value = null;
}

async function handleUpdateItemStatus(itemId: string, status: 'pending' | 'completed' | 'cancelled') {
  if (!selectedPlan.value) return;
  await updateItemStatus(selectedPlan.value.id, selectedPlan.value.items, itemId, status);
}

async function handleRemoveItem(itemId: string) {
  if (!selectedPlan.value) return;
  if (confirm('Remove this procedure from the plan?')) {
    await removeProcedure(selectedPlan.value.id, selectedPlan.value.items, itemId);
  }
}

function handleAddProcedure() {
  showDetailSheet.value = false;
  showAddProcedureSheet.value = true;
}

async function handleSaveNewProcedure(procedure: TreatmentPlanItem) {
  if (!selectedPlan.value) return;
  await addProcedure(selectedPlan.value.id, selectedPlan.value.items, procedure);
  showAddProcedureSheet.value = false;
  showDetailSheet.value = true;
}
</script>

<template>
  <div class="treatment-plans-page">
      <!-- Header with Search and New Button -->
      <div class="page-header">
        <div class="search-container">
          <Search class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by patient or procedure..."
            class="search-input"
          />
        </div>
        <button class="new-btn" @click="handleCreatePlan">
          <Plus class="w-5 h-5" />
          <span>New Plan</span>
        </button>
      </div>

      <!-- Status Filter Tabs -->
      <div class="status-tabs">
        <button
          v-for="tab in statusTabs"
          :key="tab.id"
          :class="['status-tab', { active: activeStatus === tab.id }]"
          @click="activeStatus = tab.id"
        >
          <span>{{ tab.label }}</span>
          <span v-if="tab.count > 0" class="tab-badge">{{ tab.count }}</span>
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="loading-state">
        <Loader2 class="w-8 h-8 text-primary animate-spin" />
        <p class="text-sm text-gray-500 mt-3">Loading treatment plans...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="filteredPlans.length === 0" class="empty-state">
        <ClipboardList class="w-12 h-12 text-gray-300" />
        <p class="text-gray-600 font-medium mt-3">No treatment plans found</p>
        <p class="text-sm text-gray-500 mt-1">
          {{ searchQuery || activeStatus !== 'all' ? 'Try adjusting your filters' : 'Create a new treatment plan to get started' }}
        </p>
        <button v-if="!searchQuery && activeStatus === 'all'" class="empty-add-btn" @click="handleCreatePlan">
          <Plus class="w-4 h-4" />
          <span>Create Treatment Plan</span>
        </button>
      </div>

      <!-- Treatment Plans Grid -->
      <div v-else class="plans-grid">
        <button
          v-for="plan in filteredPlans"
          :key="plan.id"
          class="plan-card"
          @click="handleSelectPlan(plan)"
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
              <!-- Patient Name -->
              <div class="patient-name">
                <User class="w-3.5 h-3.5 text-gray-400" />
                <span>{{ plan.patient?.name?.full || 'Unknown Patient' }}</span>
              </div>

              <!-- Procedures Count & Preview -->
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

    <!-- Detail Sheet -->
    <TreatmentPlanDetailSheet
      :open="showDetailSheet"
      :plan="selectedPlan"
      @update:open="showDetailSheet = $event"
      @add-procedure="handleAddProcedure"
      @edit-plan="handleEditPlan"
      @delete-plan="handleDeletePlan"
      @update-item-status="handleUpdateItemStatus"
      @remove-item="handleRemoveItem"
    />

    <!-- Form Sheet (Create/Edit) -->
    <TreatmentPlanFormSheet
      :open="showFormSheet"
      :plan="editingPlan"
      :show-patient-selector="!editingPlan"
      @update:open="showFormSheet = $event"
      @save="handleSavePlan"
    />

    <!-- Add Procedure Sheet -->
    <AddProcedureToTreatmentPlanSheet
      :open="showAddProcedureSheet"
      :plan="selectedPlan"
      @update:open="showAddProcedureSheet = $event"
      @save="handleSaveNewProcedure"
    />
  </div>
</template>

<style scoped>
.treatment-plans-page {
  padding: 16px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.search-container {
  flex: 1;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  color: #9ca3af;
}

.search-input {
  width: 100%;
  height: 48px;
  padding: 0 16px 0 44px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  font-size: 15px;
  background: white;
  transition: all 0.15s;
}

.search-input:focus {
  outline: none;
  border-color: #FFCC5E;
  box-shadow: 0 0 0 3px rgba(255, 204, 94, 0.1);
}

.search-input::placeholder {
  color: #9ca3af;
}

.new-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 48px;
  padding: 0 20px;
  background-color: #FFCC5E;
  color: #1f2937;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.new-btn:hover {
  background-color: #fbbf24;
}

.new-btn:active {
  transform: scale(0.98);
}

.status-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  overflow-x: auto;
  padding-bottom: 4px;
  -webkit-overflow-scrolling: touch;
}

.status-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.status-tab:hover {
  border-color: #d1d5db;
  background: #f9fafb;
}

.status-tab.active {
  background: #FFCC5E;
  border-color: #FFCC5E;
  color: #1f2937;
}

.tab-badge {
  padding: 2px 8px;
  background: rgba(0, 0, 0, 0.08);
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
}

.status-tab.active .tab-badge {
  background: rgba(0, 0, 0, 0.15);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  background: white;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
}

.empty-add-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 20px;
  padding: 12px 24px;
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

.patient-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.plan-items-preview {
  font-size: 12px;
  color: #6b7280;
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

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}
</style>
