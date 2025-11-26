<script setup lang="ts">
import { Sidebar } from '@lfh/ui/components/ui/sidebar';
import { PatientCentric } from '@lfh/ui/components/emr/patient/patient-centric';
import { usePatientCentric } from '#/composables/pxcentric';

const {
  open: sidebarRightOpen,
  patient,
  encountersDateRange,
  invoicesDateRange,
  recordsDateRange,
  ...pxcentricProps
} = usePatientCentric();
</script>

<template>
  <Sidebar
    v-if="sidebarRightOpen"
    class="w-[400px] h-[100vh] overflow-x-scroll bg-slate-50 border-l"
    side="right"
    collapsible="none"
  >
    <PatientCentric
      v-model:visit-date-filter="encountersDateRange"
      v-model:invoice-date-filter="invoicesDateRange"
      v-model:records-date-filter="recordsDateRange"
      class="m-2"
      :patient="patient"
      v-bind="pxcentricProps"
    />
  </Sidebar>
</template>
