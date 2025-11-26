<script setup lang="ts">
import { computed } from 'vue';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@lfh/ui/components/ui/dialog';
import {
  Eye,
  FilePlus,
  Pill,
  CreditCard,
  Receipt,
  ListOrdered,
  Stethoscope,
  Info,
  Pencil,
  Trash2,
} from 'lucide-vue-next';

const props = defineProps<{
  open: boolean;
  patient: any;
}>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
  (e: 'info'): void;
  (e: 'edit'): void;
  (e: 'delete'): void;
  (e: 'action', action: string): void;
}>();

// Patient display name
const patientName = computed(() => {
  if (!props.patient) return 'Patient';
  const name = props.patient.name;
  if (name?.full) return name.full;
  if (name?.firstName && name?.lastName) return `${name.firstName} ${name.lastName}`;
  return props.patient.id || 'Patient';
});

// Action tiles configuration - all handlers emit to parent for centralized navigation
const actions = [
  {
    id: 'view-encounters',
    label: 'View Encounters',
    icon: Eye,
    handler: () => emit('action', 'view-encounters'),
  },
  {
    id: 'add-encounter',
    label: 'Add Encounter',
    icon: FilePlus,
    handler: () => emit('action', 'add-encounter'),
  },
  {
    id: 'add-prescription',
    label: 'Add Prescription',
    icon: Pill,
    handler: () => emit('action', 'add-prescription'),
  },
  {
    id: 'account-summary',
    label: 'Account Summary',
    icon: CreditCard,
    handler: () => emit('action', 'account-summary'),
  },
  {
    id: 'bill-patient',
    label: 'Bill Patient',
    icon: Receipt,
    handler: () => emit('action', 'bill-patient'),
  },
  {
    id: 'view-history',
    label: 'View History',
    icon: ListOrdered,
    handler: () => emit('action', 'view-history'),
  },
  {
    id: 'dental-chart',
    label: 'Dental Chart Summary',
    icon: Stethoscope,
    handler: () => emit('action', 'dental-chart'),
  },
];

const handleAction = (action: typeof actions[0]) => {
  action.handler();
};

const handleInfo = () => {
  emit('info');
};

const handleEdit = () => {
  emit('edit');
};

const handleDelete = () => {
  emit('delete');
};
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="patient-modal max-w-lg p-0 border-2 border-primary/40 bg-white overflow-hidden">
      <!-- Modal Header -->
      <DialogHeader class="modal-header flex flex-row items-center justify-between px-6 py-4 border-b border-gray-200">
        <DialogTitle class="text-xl font-semibold text-primary">
          Manage Patient
        </DialogTitle>
        <div class="header-actions flex items-center gap-2">
          <button
            class="action-btn p-2 rounded-lg hover:bg-primary/10 transition-colors"
            title="Patient Info"
            @click="handleInfo"
          >
            <Info class="w-5 h-5 text-primary" />
          </button>
          <button
            class="action-btn p-2 rounded-lg hover:bg-primary/10 transition-colors"
            title="Edit Patient"
            @click="handleEdit"
          >
            <Pencil class="w-5 h-5 text-primary" />
          </button>
          <button
            class="action-btn p-2 rounded-lg hover:bg-red-50 transition-colors"
            title="Delete Patient"
            @click="handleDelete"
          >
            <Trash2 class="w-5 h-5 text-red-500" />
          </button>
        </div>
      </DialogHeader>

      <!-- Patient Name (optional display) -->
      <div v-if="patient" class="patient-info px-6 py-3 bg-gray-50 border-b border-gray-200">
        <p class="text-sm text-gray-500">Patient:</p>
        <p class="text-lg font-medium text-gray-700">{{ patientName }}</p>
      </div>

      <!-- Action Tiles Grid -->
      <div class="actions-grid grid grid-cols-3 gap-4 p-6">
        <button
          v-for="action in actions"
          :key="action.id"
          class="action-tile flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 border-primary/30 bg-white hover:bg-primary/5 hover:border-primary transition-all duration-200 min-h-[120px]"
          @click="handleAction(action)"
        >
          <div class="icon-container p-3 rounded-lg bg-primary/10">
            <component :is="action.icon" class="w-6 h-6 text-primary" />
          </div>
          <span class="action-label text-sm font-medium text-gray-700 text-center leading-tight">
            {{ action.label }}
          </span>
        </button>
      </div>
    </DialogContent>
  </Dialog>
</template>

<style scoped>
.patient-modal {
  /* Modal styling */
}

.text-primary {
  color: #FFCC5E;
}

.border-primary\/30 {
  border-color: rgba(255, 204, 94, 0.3);
}

.border-primary\/40 {
  border-color: rgba(255, 204, 94, 0.4);
}

.border-primary {
  border-color: #FFCC5E;
}

.bg-primary\/5 {
  background-color: rgba(255, 204, 94, 0.05);
}

.bg-primary\/10 {
  background-color: rgba(255, 204, 94, 0.1);
}

.hover\:bg-primary\/5:hover {
  background-color: rgba(255, 204, 94, 0.05);
}

.hover\:bg-primary\/10:hover {
  background-color: rgba(255, 204, 94, 0.1);
}

.hover\:border-primary:hover {
  border-color: #FFCC5E;
}

/* Touch feedback */
.action-tile:active {
  transform: scale(0.98);
}

.action-btn:active {
  transform: scale(0.95);
}

/* Focus states for accessibility */
.action-tile:focus {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}

.action-btn:focus {
  outline: 2px solid #FFCC5E;
  outline-offset: 2px;
}

/* Responsive adjustments */
@media (max-width: 480px) {
  .actions-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .action-tile {
    min-height: 100px;
    padding: 1rem;
  }
}
</style>
