<script setup lang="ts">
import { EncounterProceduresView as EncounterRecordsView } from '@lfh/ui/components/emr/encounter';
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
} = inject('encounter-workspace', {}) as any;

// get all procedures
const {
  data: recordsPaginated,
  pagination: recordsPagination,
  handleCreate: onRecordCreate,
  handleUpdate: onRecordUpdate,
  handleDelete: onRecordDelete,
} = useRecords(
  computed(() => ({
    type: 'medical-procedure-order',
    patient: patient?.value?.id,
  })),
  {
    populateProcedureReports: true,
    enabled: q => !!q?.patient,
  },
);
</script>

<template>
  <EncounterRecordsView
    v-if="patient && encounter"
    v-model:records-pagination="recordsPagination"
    :encounter="encounter"
    :active-encounter="activeEncounter"
    :records="recordsPaginated.data"
    :records-paginated="recordsPaginated"
    :props-by-record-type="propsByRecordType"
    :record-groups-arrangement="recordGroupsArrangement"
    :disable-create="disableCreate"
    @create="onRecordCreate"
    @update="onRecordUpdate"
    @delete="onRecordDelete"
  />
</template>
