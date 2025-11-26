<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService as useService } from '@lfh/sdk/core';
import { useEmrPatients as useList } from '@lfh/sdk/emr';
import { useRouter } from 'vue-router';
import { PatientProfileForm } from '@lfh/ui/components/emr/patient/profile';
import { PatientCardItem } from '@lfh/ui/components/emr/patient/patient-item';
import { PatientProfile } from '@lfh/ui/components/emr/patient/patient-profile';
import { toast } from '@lfh/ui/components/data/toast';
import { usePatientCentric } from '#/composables/pxcentric';
import { fromRawPerson } from '#/composables/person';
import { usePatients, useArchivePatient  } from '#/composables/emr';
import {
  Eye,
  ClipboardPlus,
  Plus,
  CopyPlus,
  DollarSign,
  Wallet,
  CreditCard,
  FilePlus,
  Pill,
  Microscope,
  ClipboardPenLine,
} from 'lucide-vue-next';
import {
  useHmos,
  useGovernments,
  usePartnerCompanies,
  useInsurances,
} from '#/composables/organizations';
import { toFieldConfigOptions } from '#/composables/utils';
import { useTemplateRef } from 'vue';
import { UseRecordCrud } from '@lfh/ui/components/emr/encounter';
import { EMR_RECORDS_TYPES_MAP } from '@lfh/ui/components/emr/records';

const { handleCreate, handleUpdate } = usePatients({}, { enabled: () => false });
const archiveFn = useArchivePatient();
const props = useService(
  useList({
    populatePersonalDetails: true,
    includeEncounters: true,
    includeRaw: true,
  }),
  {
    onArchive: archiveFn,
  },
);
props.fieldConfig.items.properties.name.itemSearch = true;
props.importFieldConfig = {
  properties: {
    firstName: {
      type: 'text',
      input: {
        validate: 'required',
      },
    },
    middleName: {
      type: 'text',
    },
    lastName: {
      type: 'text',
      input: {
        validate: 'required',
      },
    },
    dateOfBirth: {
      type: 'date',
    },
    sex: {
      type: 'select',
      input: {
        options: ['male', 'female', 'other'],
      },
      itemImport: {
        parse: v => v?.toLowerCase(),
      },
    },
    phone: {
      type: 'text',
    },
    address: {
      type: 'text',
      itemImport: {
        parse: v => {
          // parse address string into address object
          return v;
        },
      },
    },
  },
};
props.onImport = async dataarr => {
  try {
    const res = await Promise.allSettled(
      dataarr.map(data => {
        const obj = {};
        if (data.firstName) {
          obj.name ||= {};
          obj.name.firstName = data.firstName;
        }
        if (data.lastName) {
          obj.name ||= {};
          obj.name.lastName = data.lastName;
        }
        if (data.middleName) {
          obj.name ||= {};
          obj.name.middleName = data.middleName;
        }
        obj.dateOfBirth = data.dateOfBirth;
        obj.sex = data.sex;
        if (data.phone) {
          obj.contact ||= {};
          obj.contact.phone = data.phone;
        }
        if (data.address) {
          obj.address ||= {};
          obj.address.street1 = data.address;
        }
        return handleCreate(obj);
      }),
    );
    const successes = res.filter(res => res.status === 'fulfilled');
    const errors = res.filter(res => res.status === 'rejected');
    toast.success(`Imported ${successes.length} patients (failed ${errors.length} items)`);
  } catch (error) {
    console.error('Failed to import patients', error);
    toast.error(`Failed to import patients. ${error.message}`);
  }
};

const { onSelectPatient, onCreateEncounter, onCreateMedicalRecord, medicalRecordCrudProps } =
  usePatientCentric();

const router = useRouter();
const recordCrudRef = useTemplateRef('useRecordCrudRef');
props.actions.push(
  ...[
    {
      name: 'openRecord',
      icon: ClipboardPlus,
      scope: 'item',
      handler: onSelectPatient,
    },
    {
      name: 'viewEncounters',
      icon: Eye,
      scope: 'item',
      handler: item => {
        router.push({
          name: 'emr-patient-encounters',
          params: { id: item.id },
        });
      },
    },
    {
      name: 'addNew',
      icon: Plus,
      scope: 'item',
      subactions: [
        {
          name: 'addEncounter',
          icon: FilePlus,
          handler: async item =>
            onCreateEncounter({
              patient: item,
            }),
        },
        {
          name: 'addPrescription',
          icon: Pill,
          handler: async () => {
            recordCrudRef.value?.triggerCreate(EMR_RECORDS_TYPES_MAP['medication-order']);
          },
        },
        {
          name: 'addLabOrder',
          icon: Microscope,
          handler: async () => {
            recordCrudRef.value?.triggerCreate(EMR_RECORDS_TYPES_MAP['lab-test-order']);
          },
        },
        {
          name: 'addImagingOrder',
          icon: ClipboardPenLine,
          handler: async () => {
            recordCrudRef.value?.triggerCreate(EMR_RECORDS_TYPES_MAP['imaging-test-order']);
          },
        },
      ],
    },
    {
      name: 'topUp',
      icon: CopyPlus,
      scope: 'item',
      handler: async item => {
        router.push({
          name: 'billing-reports-accounts-details',
          params: { id: item.id },
        });
      },
    },
    {
      name: 'billPatient',
      icon: DollarSign,
      scope: 'item',
      handler: async item => {
        router.push({
          name: 'billing-pos',
          params: { id: item.id },
        });
      },
    },
    {
      name: 'viewPatientBillingSummary',
      icon: Wallet,
      scope: 'item',
      handler: item => {
        router.push({
          name: 'billing-reports-accounts-details',
          params: { id: item.id },
        });
      },
    },
  ],
);

const onCreate = async ({ triggerDialog }, data) => {
  try {
    await handleCreate(data);
    toast.success('Created patient');
    triggerDialog(false);
  } catch (error) {
    console.error('Failed to create patient', error);
    toast.error(`Failed to create patient. ${error.message}`);
  }
};
const onUpdate = async ({ triggerDialog }, item, data) => {
  try {
    await handleUpdate(item, data);
    toast.success('Updated patient');
    triggerDialog(false);
  } catch (error) {
    console.error('Failed to update patient', error);
    toast.error(`Failed to update patient. ${error.message}`);
  }
};

const insurances = toFieldConfigOptions(useInsurances());
const governmentoptions = toFieldConfigOptions(useGovernments());
const hmosoptions = toFieldConfigOptions(useHmos());
const companyoptions = toFieldConfigOptions(usePartnerCompanies());
</script>

<template>
  <Page
    title="Patient List"
    subtitle="Review existing records, update details, or add new patients to the list"
    description="Comprehensive patient management system - maintain complete patient demographics, track medical histories, update contact information, register new patients, organize healthcare records, manage patient relationships with providers, search patient database, and ensure accurate record-keeping for all individuals receiving care at your facility"
    hide-back
  >
    <UseRecordCrud
      v-bind="medicalRecordCrudProps"
      ref="useRecordCrudRef"
      @create="onCreateMedicalRecord(undefined, $event)"
    />
    <DataTable
      v-bind="props"
      archive-action
      create-action
      refresh-action
      edit-action
      import-action
      view-action
      view-label="Preview"
      view-dialog-hide-header
      action-on-item-click="viewEncounters"
      :loading="props.loading"
      :views="['grid', 'table', 'list']"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
      :create-dialog-class="['min-w-[70vw]']"
      :edit-dialog-class="['min-w-[70vw]']"
      :view-dialog-class="['min-w-[70vw]']"
      :import-dialog-class="['max-w-3xl']"
    >
      <template #view-form="{ containerClass, item }">
        <PatientProfile
          :container-class="containerClass"
          :patient="fromRawPerson(item.personalDetailsRaw || item)"
        />
      </template>
      <template #item="{ item, onClick }">
        <PatientCardItem
          class="p-2 border border-zinc-200 rounded-sm hover:bg-zinc-50 hover:border-zinc-300 h-full cursor-pointer"
          :patient="fromRawPerson(item.personalDetailsRaw || item)"
          :encounter-count="item.encountersCount"
          @click="onClick()"
        />
      </template>
      <template #create-form="{ triggerDialog, containerClass }">
        <PatientProfileForm
          :insurances="insurances"
          :hmos="hmosoptions"
          :governments="governmentoptions"
          :companies="companyoptions"
          :container-class="containerClass"
          @submit="onCreate({ triggerDialog }, $event)"
        />
      </template>
      <template #edit-form="{ triggerDialog, item, containerClass }">
        <PatientProfileForm
          :insurances="insurances"
          :hmos="hmosoptions"
          :governments="governmentoptions"
          :companies="companyoptions"
          :container-class="containerClass"
          :initial-value="fromRawPerson(item.personalDetailsRaw || item)"
          @submit="onUpdate({ triggerDialog }, item, $event)"
        />
      </template>
    </DataTable>
  </Page>
</template>
