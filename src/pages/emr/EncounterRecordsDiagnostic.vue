<script setup lang="ts">
import { EncounterDiagnosticView as EncounterRecordsView } from '@lfh/ui/components/emr/encounter';
import { inject, computed } from 'vue';
import { useRecords } from '#/composables/emr';

// inherit from workspace
const {
  patient,
  encounter,
  activeEncounter,
  propsByRecordType,
  recordGroupsArrangement,
  disableCreate,
  onRecordCreate,
  onRecordUpdate,
  onRecordDelete,
} = inject('encounter-workspace', {}) as any;
const { data: records } = useRecords(
  computed(() => ({
    type: 'lab-test-result',
    patient: patient?.value?.id,
  })),
  {
    enabled: q => q?.patient,
  },
);
</script>

<template>
  <EncounterRecordsView
    v-if="patient && encounter"
    :encounter="encounter"
    :active-encounter="activeEncounter"
    :records="records.data"
    :props-by-record-type="propsByRecordType"
    :record-groups-arrangement="recordGroupsArrangement"
    :disable-create="disableCreate"
    @create="onRecordCreate"
    @update="onRecordUpdate"
    @delete="onRecordDelete"
  />
</template>
