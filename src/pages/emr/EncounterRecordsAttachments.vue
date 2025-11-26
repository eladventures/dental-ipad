<script setup lang="ts">
import { EncounterClassicAttachmentsView as EncounterRecordsView } from '@lfh/ui/components/emr/encounter';
import { inject } from 'vue';

// inherit from workspace
const {
  patient,
  encounter,
  activeEncounter,
  records,
  propsByRecordType,
  recordGroupsArrangement,
  disableCreate,
  onRecordCreate,
  onRecordUpdate,
  onRecordDelete,
} = inject('encounter-workspace', {}) as any;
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
