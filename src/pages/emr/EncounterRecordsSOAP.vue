<script setup lang="ts">
import { EncounterSoapView as EncounterRecordsView } from '@lfh/ui/components/emr/encounter';
import { inject, computed } from 'vue';
import { useActiveOrganization } from '@lfh/sdk/organizations';

// Get organization print header settings for alignment and custom header
const activeOrganization = useActiveOrganization();
const isLeftAligned = computed(() => {
  const template = activeOrganization.value?.mf_printHeaderTemplate?.template;
  return template === 'default'; // default is left-aligned, template-2 is center-aligned
});

// Custom header template for print components
const printHeaderTemplate = computed(() => {
  return activeOrganization.value?.mf_printHeaderTemplate || null;
});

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
    :is-left-aligned="isLeftAligned"
    :print-header-template="printHeaderTemplate"
    @create="onRecordCreate"
    @update="onRecordUpdate"
    @delete="onRecordDelete"
  />
</template>
