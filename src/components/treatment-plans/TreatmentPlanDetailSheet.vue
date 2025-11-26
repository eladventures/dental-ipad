<script setup lang="ts">
/**
 * Treatment Plan Detail Sheet
 * Shows treatment plan details with procedures list and actions
 * iPad-optimized bottom sheet with touch-friendly targets
 */
import { ref, computed, watch } from 'vue';
import {
  X,
  Plus,
  CheckCircle,
  Clock,
  XCircle,
  Trash2,
  Edit3,
  Calendar,
  DollarSign,
  AlertCircle,
  MoreVertical,
  Check,
} from 'lucide-vue-next';
import type { TreatmentPlanRecord, TreatmentPlanItem } from '#/composables/treatment-plans';

const props = defineProps<{
  open: boolean;
  plan: TreatmentPlanRecord | null;
}>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'add-procedure'): void;
  (e: 'edit-plan', plan: TreatmentPlanRecord): void;
  (e: 'delete-plan', plan: TreatmentPlanRecord): void;
  (e: 'update-item-status', itemId: string, status: 'pending' | 'completed' | 'cancelled'): void;
  (e: 'remove-item', itemId: string): void;
}>();

const showItemMenu = ref<string | null>(null);

function handleClose() {
  emit('update:open', false);
}

function toggleItemMenu(itemId: string) {
  showItemMenu.value = showItemMenu.value === itemId ? null : itemId;
}

function handleItemStatusChange(item: TreatmentPlanItem, status: 'pending' | 'completed' | 'cancelled') {
  if (item.id) {
    emit('update-item-status', item.id, status);
  }
  showItemMenu.value = null;
}

function handleRemoveItem(item: TreatmentPlanItem) {
  if (item.id) {
    emit('remove-item', item.id);
  }
  showItemMenu.value = null;
}

// Close menu when clicking outside
function handleOverlayClick() {
  showItemMenu.value = null;
}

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

const completedCount = computed(() => {
  return props.plan?.items?.filter(item => item.status === 'completed').length || 0;
});

const totalCount = computed(() => {
  return props.plan?.items?.length || 0;
});

const progress = computed(() => {
  if (totalCount.value === 0) return 0;
  return Math.round((completedCount.value / totalCount.value) * 100);
});

// Close sheet when plan is null
watch(() => props.plan, (newVal) => {
  if (!newVal && props.open) {
    emit('update:open', false);
  }
});
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="open && plan" class="sheet-overlay" @click="handleClose">
        <div class="sheet-container" @click.stop="handleOverlayClick">
          <!-- Header -->
          <div class="sheet-header">
            <div class="flex items-center gap-3">
              <h2 class="text-xl font-bold text-gray-900">Treatment Plan</h2>
              <span
                :class="[
                  'px-2 py-0.5 rounded-full text-xs font-semibold',
                  getStatusConfig(plan.status).bg,
                  getStatusConfig(plan.status).color,
                ]"
              >
                {{ getStatusConfig(plan.status).label }}
              </span>
            </div>
            <div class="flex items-center gap-2">
              <button
                @click="$emit('edit-plan', plan)"
                class="h-touch-sm w-touch-sm flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Edit plan"
              >
                <Edit3 :size="20" class="text-gray-600" />
              </button>
              <button
                @click="handleClose"
                class="h-touch-sm w-touch-sm flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Close"
              >
                <X :size="24" class="text-gray-600" />
              </button>
            </div>
          </div>

          <!-- Content -->
          <div class="sheet-content">
            <!-- Summary Card -->
            <div class="summary-card">
              <div class="summary-row">
                <div class="summary-item">
                  <Calendar class="w-4 h-4 text-gray-400" />
                  <span class="text-sm text-gray-600">{{ formatDate(plan.createdAt) }}</span>
                </div>
                <div class="summary-item">
                  <DollarSign class="w-4 h-4 text-gray-400" />
                  <span class="text-sm font-semibold text-gray-900">{{ formatCurrency(plan.totalCost) }}</span>
                </div>
              </div>

              <!-- Progress Bar -->
              <div class="progress-section">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm text-gray-600">Progress</span>
                  <span class="text-sm font-semibold text-gray-900">{{ completedCount }} / {{ totalCount }}</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
                </div>
              </div>
            </div>

            <!-- Notes -->
            <div v-if="plan.notes" class="notes-section">
              <p class="text-sm text-gray-600">{{ plan.notes }}</p>
            </div>

            <!-- Procedures List -->
            <div class="procedures-section">
              <div class="section-header">
                <h3 class="section-title">Procedures</h3>
                <button
                  @click="$emit('add-procedure')"
                  class="add-btn"
                >
                  <Plus class="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>

              <div v-if="plan.items?.length === 0" class="empty-state">
                <AlertCircle class="w-10 h-10 text-gray-300" />
                <p class="text-sm text-gray-500 mt-2">No procedures added yet</p>
              </div>

              <div v-else class="procedures-list">
                <div
                  v-for="item in plan.items"
                  :key="item.id"
                  class="procedure-item"
                  :class="{ 'opacity-50': item.status === 'cancelled' }"
                >
                  <div class="procedure-content">
                    <div class="flex items-center gap-2">
                      <button
                        v-if="item.status !== 'completed'"
                        @click="handleItemStatusChange(item, 'completed')"
                        class="check-btn"
                      >
                        <div class="check-circle">
                          <Check class="w-3 h-3 text-transparent group-hover:text-gray-400" />
                        </div>
                      </button>
                      <div
                        v-else
                        class="check-completed"
                      >
                        <Check class="w-3 h-3 text-white" />
                      </div>
                      <div class="flex-1">
                        <p class="procedure-name" :class="{ 'line-through': item.status === 'completed' || item.status === 'cancelled' }">
                          {{ item.procedure }}
                        </p>
                        <div class="procedure-meta">
                          <span v-if="item.tooth" class="tooth-badge">#{{ item.tooth }}</span>
                          <span class="procedure-cost">{{ formatCurrency(item.cost) }}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Item Actions -->
                  <div class="procedure-actions">
                    <button
                      @click.stop="toggleItemMenu(item.id || '')"
                      class="action-btn"
                    >
                      <MoreVertical class="w-5 h-5 text-gray-400" />
                    </button>

                    <!-- Dropdown Menu -->
                    <Transition name="menu">
                      <div
                        v-if="showItemMenu === item.id"
                        class="item-menu"
                        @click.stop
                      >
                        <button
                          v-if="item.status !== 'pending'"
                          @click="handleItemStatusChange(item, 'pending')"
                          class="menu-item"
                        >
                          <Clock class="w-4 h-4" />
                          <span>Mark Pending</span>
                        </button>
                        <button
                          v-if="item.status !== 'completed'"
                          @click="handleItemStatusChange(item, 'completed')"
                          class="menu-item"
                        >
                          <CheckCircle class="w-4 h-4" />
                          <span>Mark Completed</span>
                        </button>
                        <button
                          v-if="item.status !== 'cancelled'"
                          @click="handleItemStatusChange(item, 'cancelled')"
                          class="menu-item text-amber-600"
                        >
                          <XCircle class="w-4 h-4" />
                          <span>Cancel</span>
                        </button>
                        <div class="menu-divider"></div>
                        <button
                          @click="handleRemoveItem(item)"
                          class="menu-item text-red-600"
                        >
                          <Trash2 class="w-4 h-4" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </Transition>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="sheet-footer">
            <button
              @click="$emit('delete-plan', plan)"
              class="delete-btn"
            >
              <Trash2 class="w-5 h-5" />
              <span>Delete Plan</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.sheet-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 50;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.sheet-container {
  background: white;
  border-radius: 24px 24px 0 0;
  width: 100%;
  max-width: 640px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -4px 6px -1px rgba(0, 0, 0, 0.1);
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.sheet-content {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

.sheet-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.summary-card {
  background: #f9fafb;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-section {
  margin-top: 8px;
}

.progress-bar {
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #22c55e;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.notes-section {
  background: #fffbeb;
  border: 1px solid #fef3c7;
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 16px;
}

.procedures-section {
  margin-top: 8px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  background: #FFCC5E;
  color: #1f2937;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.add-btn:hover {
  background: #fbbf24;
}

.add-btn:active {
  transform: scale(0.98);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
}

.procedures-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.procedure-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 12px 16px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  position: relative;
}

.procedure-content {
  flex: 1;
}

.check-btn {
  padding: 4px;
  border: none;
  background: transparent;
  cursor: pointer;
}

.check-circle {
  width: 20px;
  height: 20px;
  border: 2px solid #d1d5db;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.check-btn:hover .check-circle {
  border-color: #22c55e;
  background: #f0fdf4;
}

.check-btn:hover .check-circle svg {
  color: #22c55e;
}

.check-completed {
  width: 20px;
  height: 20px;
  background: #22c55e;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.procedure-name {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
}

.procedure-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}

.tooth-badge {
  display: inline-block;
  padding: 2px 6px;
  background: #f3f4f6;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  color: #374151;
}

.procedure-cost {
  font-size: 12px;
  color: #6b7280;
}

.procedure-actions {
  position: relative;
}

.action-btn {
  padding: 8px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
}

.action-btn:hover {
  background: #f3f4f6;
}

.item-menu {
  position: absolute;
  top: 100%;
  right: 0;
  width: 180px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  z-index: 10;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 12px 16px;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #374151;
  cursor: pointer;
  transition: background 0.15s;
}

.menu-item:hover {
  background: #f3f4f6;
}

.menu-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 4px 0;
}

.delete-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 24px;
  background: #fef2f2;
  color: #dc2626;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.delete-btn:hover {
  background: #fee2e2;
}

.delete-btn:active {
  transform: scale(0.98);
}

/* Touch targets */
.h-touch-sm {
  min-height: 44px;
}

.w-touch-sm {
  min-width: 44px;
}

/* Transitions */
.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.3s ease;
}

.sheet-enter-active .sheet-container,
.sheet-leave-active .sheet-container {
  transition: transform 0.3s ease;
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.sheet-enter-from .sheet-container,
.sheet-leave-to .sheet-container {
  transform: translateY(100%);
}

.menu-enter-active,
.menu-leave-active {
  transition: all 0.2s ease;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-8px);
}
</style>
