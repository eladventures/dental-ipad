<script setup lang="ts">
import { RouterView, useRouter, useRoute } from 'vue-router';
import { Tabs } from '@lfh/ui/components/data/tabs';
import { ScrollText, FileText, Baby, Stethoscope, Paperclip, Bolt } from 'lucide-vue-next';
import { PatientCard } from '@lfh/ui/components/emr/patient/patient-card';
import { toast } from '@lfh/ui/components/data/toast';
import { inject } from 'vue';
import { usePatientCentric } from '#/composables/pxcentric';
import { usePatients } from '#/composables/emr';
import { toFieldConfigOptions } from '#/composables/utils';
import {
  useHmos,
  useGovernments,
  usePartnerCompanies,
  useInsurances,
} from '#/composables/organizations';

const props = withDefaults(
  defineProps<{
    tab?: string;
    routeNamePrefix?: string;
  }>(),
  {
    tab: 'classic',
    routeNamePrefix: 'emr-encounter-workspace-records',
  },
);

const { onSelectPatient: onSelectPxCentricPatient } = usePatientCentric();

// inherit from workspace
const { patient, handlePatientArchive, handlePatientMerge, generatePatientQrCode, encounter } =
  inject('encounter-workspace', {}) as any;

// patient card handlers
const pxoptions = toFieldConfigOptions(usePatients());

// Extract handleUpdate from usePatients
const { handleUpdate } = usePatients({}, { enabled: () => false });

// Get organization options for edit form
const insurances = toFieldConfigOptions(useInsurances());
const governments = toFieldConfigOptions(useGovernments());
const hmos = toFieldConfigOptions(useHmos());
const companies = toFieldConfigOptions(usePartnerCompanies());

const onOpenRecordSummary = () => onSelectPxCentricPatient(patient.value);
const onArchive = async () => {
  try {
    await handlePatientArchive();
    toast.success('Patient archived');
    router.push({ name: 'emr-patients' });
  } catch (error) {
    console.error('Failed to archive patient', error);
    toast.error(`Failed to archive patient. ${error.message}`);
  }
};
const onMerge = async (conf: any) => {
  try {
    await handlePatientMerge(conf);
    toast.success('Merged patients');
  } catch (error) {
    console.error('Failed to merge patients', error);
    toast.error(`Failed to merge patients. ${error.message}`);
  }
};

const onEdit = async (patient: any, data: any) => {
  try {
    await handleUpdate(patient, data);
    toast.success('Patient updated successfully');
  } catch (error) {
    console.error('Failed to update patient', error);
    toast.error(`Failed to update patient. ${error.message}`);
  }
};

// routing
const tabs = [
  {
    name: 'classic',
    label: 'Classic',
    icon: ScrollText,
    route: { push: 'classic' },
  },
  {
    name: 'soap',
    label: 'SOAP',
    icon: FileText,
    route: { push: 'soap' },
  },
  {
    name: 'dental',
    label: 'Dental',
    icon: Bolt,
    route: { push: 'dental' },
  },
  {
    name: 'pedia',
    label: 'Pedia',
    icon: Baby,
    route: { push: 'pedia' },
  },
  {
    name: 'pme',
    label: 'PME',
    icon: Stethoscope,
    route: { push: 'pme' },
  },
  {
    name: 'procedures',
    label: 'Procedures',
    icon: Stethoscope,
    route: { push: 'procedures' },
  },
  {
    name: 'attachments',
    label: 'Attachments',
    icon: Paperclip,
    route: { push: 'attachments' },
  },
  {
    name: 'diagnostics',
    label: 'Diagnostics',
    icon: Stethoscope,
    route: { push: 'diagnostics' },
  },
  // {
  //   name: 'konsulta',
  //   label: 'Konsulta',
  //   icon: Stethoscope,
  //   route: { push: 'konsulta' },
  // },
  // {
  //   name: 'eclaims',
  //   label: 'E-Claims',
  //   icon: Stethoscope,
  //   route: { push: 'eclaims' },
  // },
];
const router = useRouter();
const route = useRoute();
const onTabChange = (tabName: string) => {
  const tab = tabs.find(t => t.name === tabName);
  if (!tab) return;
  router.push({
    name: props.routeNamePrefix + '-' + tab.route.push,
    query: route.query,
    params: route.params,
  });
};
</script>

<template>
  <template v-if="patient && encounter">
    <PatientCard
      v-if="encounter"
      class="rounded-tr-xl"
      expanded
      archive-action
      merge-action
      edit-action
      :patient="patient!"
      :patients="pxoptions"
      :insurances="insurances"
      :governments="governments"
      :hmos="hmos"
      :companies="companies"
      @open-record-summary="onOpenRecordSummary"
      @archive="onArchive"
      @merge="onMerge"
      @edit="onEdit"
      @open-qr-code="generatePatientQrCode(patient)"
    />
    <Tabs
      :items="tabs"
      :model-value="tab"
      tabs-class="overflow-x-auto"
      @update:model-value="onTabChange"
    >
      <RouterView />
    </Tabs>
  </template>
</template>
