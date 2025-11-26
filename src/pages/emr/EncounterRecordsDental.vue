<script setup lang="ts">
import { EncounterDentalView as EncounterRecordsView } from '@lfh/ui/components/emr/encounter';
import { inject, ref, watch, computed } from 'vue';
import { useRecords } from '#/composables/emr';

// inherit from workspace
const {
  patient,
  encounter,
  activeEncounter,
  encounters,
  records: recordsOrig,
  propsByRecordType,
  recordGroupsArrangement,
  disableCreate,
  onRecordCreate,
  onRecordUpdate,
  onRecordDelete,
} = inject('encounter-workspace', {}) as any;

const encountersSelected = ref([]);
watch(patient, (oldValue, newValue) => {
  if (oldValue?.id === newValue?.id) return;
  encountersSelected.value = [];
});
const { data: recordsSelectedPaginated } = useRecords(
  computed(() => ({
    type: 'dental-note',
    encounter: {
      $in: encountersSelected.value.map(encounter => encounter.id),
    },
  })),
  {
    enabled: q => !!q.encounter?.$in?.length,
  },
);
const records = computed(() => [
  ...(recordsOrig?.value?.data || []),
  ...(encountersSelected.value?.length ? recordsSelectedPaginated.value?.data || [] : []),
]);
</script>

<template>
  <EncounterRecordsView
    v-if="patient && encounter"
    v-model:encounters-selected="encountersSelected"
    :encounters="encounters"
    :active-encounter="activeEncounter"
    :encounter="encounter"
    :records="records"
    :props-by-record-type="propsByRecordType"
    :record-groups-arrangement="recordGroupsArrangement"
    :disable-create="disableCreate"
    @create="onRecordCreate"
    @update="onRecordUpdate"
    @delete="onRecordDelete"
  />
</template>

<style scoped>
/* iPad-Specific Optimizations for Dental Records */

/* Increase touch targets for periodontal chart cells */
:deep(.periodontal-chart td) {
  min-width: 60px;
  min-height: 80px;
  padding: 12px;
}

/* Make tooth SVGs larger for easier tapping */
:deep(.periodontal-chart svg) {
  min-width: 50px;
  min-height: 70px;
}

/* Increase touch target for hover/click triggers */
:deep([data-radix-hover-card-trigger]) {
  min-width: 60px;
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Larger tab buttons for touch */
:deep(.tabs-list button) {
  min-height: 44px;
  font-size: 1rem;
  padding: 0.75rem 1.25rem;
}

/* Increase table row heights for touch */
:deep(table tbody tr) {
  min-height: 60px;
}

:deep(table tbody td) {
  padding: 1rem 0.75rem;
}

/* Larger action buttons in table */
:deep(table button) {
  min-width: 44px;
  min-height: 44px;
  padding: 0.5rem;
}

/* Make dialog/form fields more touch-friendly */
:deep(input),
:deep(textarea),
:deep(select) {
  min-height: 44px;
  font-size: 16px; /* Prevents iOS zoom on focus */
  padding: 0.75rem;
}

/* Larger checkboxes and radio buttons */
:deep(input[type="checkbox"]),
:deep(input[type="radio"]) {
  width: 24px;
  height: 24px;
  min-width: 44px;
  min-height: 44px;
  cursor: pointer;
}

/* Increase spacing for checkbox labels */
:deep(.checkbox-label),
:deep(.radio-label) {
  min-height: 44px;
  display: flex;
  align-items: center;
  padding: 0.5rem;
}

/* Make dialog content scrollable with momentum */
:deep([role="dialog"]) {
  max-height: 90vh;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

/* Larger dialog close button */
:deep([role="dialog"] button[aria-label*="close"]) {
  min-width: 44px;
  min-height: 44px;
}

/* Responsive adjustments for landscape mode */
@media (orientation: landscape) {
  :deep(.periodontal-chart) {
    zoom: 1.1;
  }
}

/* Optimize for larger iPad screens */
@media (min-width: 1024px) {
  :deep(.periodontal-chart td) {
    min-width: 70px;
    min-height: 90px;
  }

  :deep(.periodontal-chart svg) {
    min-width: 60px;
    min-height: 80px;
  }
}

/* Reduce zoom on smaller iPad/portrait */
@media (max-width: 768px) {
  :deep(.periodontal-chart) {
    zoom: 0.9;
  }
}
</style>
