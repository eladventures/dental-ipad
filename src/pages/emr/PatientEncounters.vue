<script setup lang="ts">
import { Eye, FolderX } from 'lucide-vue-next';
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService as useService, useSdk, formatPersonName  } from '@lfh/sdk/core';
import { useEmrEncounters as useList } from '@lfh/sdk/emr';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { computed, toRef } from 'vue';
import { useRouter } from 'vue-router';
import { usePatient, usePatients, useArchivePatient, useMergePatient  } from '#/composables/emr';
import { toFieldConfigOptions } from '#/composables/utils';
import {
  useHmos,
  useGovernments,
  usePartnerCompanies,
  useInsurances,
} from '#/composables/organizations';
import { PatientCard } from '@lfh/ui/components/emr/patient/patient-card';
import { toast } from '@lfh/ui/components/data/toast';
import { EncounterCardItem } from '@lfh/ui/components/emr/encounter/encounter-item';
import { usePatientCentric } from '#/composables/pxcentric';

const props = defineProps<{
  patientId: string;
}>();

const router = useRouter();

// patient
const { data: patient, generateQrCode, addAccount } = usePatient(toRef(props, 'patientId'));

const { onSelectPatient } = usePatientCentric();
const archiveFn = useArchivePatient();
const mergeFn = useMergePatient();

// Extract handleUpdate from usePatients
const { handleUpdate } = usePatients({}, { enabled: () => false });

// Get patient options for merge
const pxoptions = toFieldConfigOptions(usePatients());

// Get organization options for edit form
const insurances = toFieldConfigOptions(useInsurances());
const governments = toFieldConfigOptions(useGovernments());
const hmos = toFieldConfigOptions(useHmos());
const companies = toFieldConfigOptions(usePartnerCompanies());
const patientCardProps = {
  onAddAccount: creds => addAccount(creds).then(() => toast.success('Account added')),
  onOpenQrCode: () => generateQrCode(patient.value),
  onOpenRecordSummary: () => onSelectPatient(patient.value),
  onArchive: async () => {
    try {
      await archiveFn(patient.value);
      toast.success('Patient archived');
      await router.push({ name: 'emr-patients' });
    } catch (error) {
      console.error(error);
      toast.error(`Failed to archive patient. ${error.message}`);
    }
  },
  patients: pxoptions,
  onMerge: async (conf: any) => {
    try {
      await mergeFn(patient.value, conf);
      toast.success('Merged patients');
    } catch (error) {
      console.error('Failed to merge patients', error);
      toast.error(`Failed to merge patients. ${error.message}`);
    }
  },
  onEdit: async (patient: any, data: any) => {
    try {
      await handleUpdate(patient, data);
      toast.success('Patient updated successfully');
    } catch (error) {
      console.error('Failed to update patient', error);
      toast.error(`Failed to update patient. ${error.message}`);
    }
  },
  insurances,
  governments,
  hmos,
  companies,
};

// encounters
const query = computed(() => ({
  patient: props.patientId,
}));
const propsForwarded = useService(
  useList({
    includeRecords: true,
    query,
  }),
);
propsForwarded.fieldConfig.items.properties.providers.renderConfig = {
  stringify: val => formatPersonName(val?.name),
};

propsForwarded.actions.push(
  ...[
    {
      name: 'view',
      priority: 'primary',
      scope: 'item',
      icon: Eye,
      handler: item => {
        router.push({
          name: 'emr-encounter-workspace',
          query: { 
            encounter: item.id,
            patient: props.patientId,
            goBackRoute: JSON.stringify({ 
              name: 'emr-patient-encounters', 
              params: { id: props.patientId } 
            }),
          },
        });
      },
    },
  ],
);

const sdk = useSdk();
const activeOrganization = useActiveOrganization();
const onCreateEncounter = async () => {
  try {
    const created = await sdk.create('medical-encounters', {
      type: 'outpatient',
      patient: patient.value.id,
      facility: activeOrganization.value.parent || activeOrganization.value.id,
    });
    toast.success('Created encounter');
    router.push({
      name: 'emr-encounter-workspace',
      query: { 
        encounter: created.id,
        patient: props.patientId,
        goBackRoute: JSON.stringify({ 
          name: 'emr-patient-encounters', 
          params: { id: props.patientId } 
        }),
      },
    });
    propsForwarded.refetch();
  } catch (error) {
    console.error(`Failed to create encounter: ${error}`);
    toast.error(`Failed to create encounter. ${error.message}`);
  }
};

const onNavigate = () => {
  router.push({ name: 'emr-patients' });
};
</script>

<template>
  <Page
    title="Patient Encounters"
    subtitle="View and manage this patient's medical encounters and related details"
    :on-navigate="onNavigate"
  >
    <PatientCard
      class="border-solid rounded"
      :patient="patient"
      v-bind="patientCardProps"
      archive-action
      merge-action
      edit-action
      expanded
      add-account-action
    />
    <DataTable
      v-bind="propsForwarded"
      delete-action
      create-action
      :create-action-handler="onCreateEncounter"
      :delete-icon="FolderX"
      :views="['grid', 'table']"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #item="{ item, onClick }">
        <EncounterCardItem :encounter="item" :record-count="item.recordsTotal" @click="onClick()" />
      </template>
    </DataTable>
  </Page>
</template>
