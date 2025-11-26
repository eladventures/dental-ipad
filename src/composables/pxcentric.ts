import { ref, computed } from 'vue';
import { get, useToggle, createGlobalState } from '@vueuse/core';
import { usePatient, usePatients, useRecords, useEncounters, useEncounter } from './emr';
import { useEncounterWorkspace } from './emr.encounter.workspace';
import { toFieldConfigOptions } from './utils';
import { useInvoices } from './billing';
import { useRouter } from 'vue-router';
import { omit } from 'lodash-es';
import { subDays, startOfDay, endOfDay } from 'date-fns';
import { toast } from '@lfh/ui/components/data/toast';
import { confirm } from '@lfh/ui/components/data/alert';
import { useHmos, useGovernments, usePartnerCompanies } from '#/composables/organizations';

export const usePatientCentric = createGlobalState(() => {
  const [open, toggleOpen] = useToggle();

  const router = useRouter();

  // patient details
  const patientId = ref<string>('');
  const { data: patient, handleArchive: handleArchivePatient } = usePatient(patientId);
  const { handleUpdate: handleUpdatePatient } = usePatients(undefined, { enabled: () => false });

  const onSelectPatient = (px: any, opts?: any) => {
    opts = Object.assign(
      {
        toggleOpen: true,
      },
      opts,
    );

    // set the patient
    const pxid = typeof px === 'string' ? px : px?.id;
    if (!pxid) return;
    if (pxid !== patientId.value) {
      patientId.value = pxid;
    }

    // open the patient centric view
    if (opts?.toggleOpen) {
      toggleOpen(true);
    }
  };

  // manage actions
  const { data: activeEncounter, handleCreate: handleCreateActiveEncounter } = useEncounter(
    computed(() => ({
      patient: patient.value?.id,
      $active: true,
    })),
    {
      enabled: q => !!q?.patient,
      parseCreate: data => ({
        type: 'outpatient',
        patient: patient.value,
      }),
    },
  );
  const onViewEncounter = (encounter: any = activeEncounter.value) => {
    if (!encounter?.id) return;
    router.push({
      name: 'emr-encounter-workspace',
      query: { encounter: encounter.id },
    });
  };
  const onEditPatientDetails = async (data: any) => handleUpdatePatient(patient.value, data);
  const editPatientFormProps = {
    governments: toFieldConfigOptions(useGovernments()),
    hmos: toFieldConfigOptions(useHmos()),
    companies: toFieldConfigOptions(usePartnerCompanies()),
  };
  const onArchivePatient = async () => {
    try {
      const confirmed = await confirm('Are you sure you want to archive this patient?');
      if (!confirmed) return;
      await handleArchivePatient(patient.value);
      patientId.value = '';
      toggleOpen(false);
      toast.success('Patient archived');
    } catch (error) {
      console.error('Failed to archive patient', error);
      toast.error(`Failed to archive patient. ${error.message}`);
    }
  };
  const { propsByRecordType, onRecordCreate } = useEncounterWorkspace({
    patientId: computed(() => patient.value?.id),
  });
  const onCreateMedicalRecord = (encounter: any = activeEncounter.value, data: any) =>
    onRecordCreate({
      ...data,
      encounter: encounter?.id,
    });
  const medicalRecordCrudProps = {
    propsByRecordType,
  };
  const onBillPatient = () => {
    if (!activeEncounter.value?.id) {
      router.push({
        name: 'billing-pos',
      });
      return;
    }
    router.push({
      name: 'billing-transaction-workspace',
      params: { id: activeEncounter.value.id },
    });
  };
  const onTopUpPatient = (invoice: any) => {
    router.push({
      name: 'billing-customers-transactions',
      params: { id: patient.value.id },
    });
  };
  const onViewAccountSummary = () => {
    router.push({
      name: 'billing-reports-accounts-details',
      params: { id: patient.value.id },
    });
  };
  const onViewCreditBalance = () => {
    router.push({
      name: 'billing-reports-accounts-details',
      params: { id: patient.value.id },
    });
  };
  const onCreateEncounter = async data => {
    try {
      const encounter: any = await handleCreateEncounter({
        type: 'outpatient',
        patient: patient.value,
        ...data,
      });
      router.push({
        name: 'emr-encounter-workspace',
        query: { encounter: encounter.id },
      });
    } catch (error) {
      console.error('Failed to create encounter', error);
      toast.error(`Failed to create encounter. ${error.message}`);
    }
  };

  // visits
  const encountersDateRange = ref({
    start: subDays(new Date(), 7).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });
  const {
    data: encountersPaginated,
    handleCreate: handleCreateEncounter,
    handleDelete: handleDeleteEncounter,
  } = useEncounters(
    computed(() => ({
      patient: get(patient)?.id,
      createdAt: {
        $gte: startOfDay(new Date(encountersDateRange.value.start)).getTime(),
        $lte: endOfDay(new Date(encountersDateRange.value.end)).getTime(),
      },
    })),
    {
      populateRecords: true,
      enabled: q => !!q?.patient,
    },
  );
  const encounters = computed(() => get(encountersPaginated)?.data || []);
  const onViewEncounterLogs = (encounter: any) => {
    router.push({
      name: 'emr-encounter-workspace',
      query: { encounter: encounter.id },
    });
  };
  const onDeleteEncounter = async (encounter: any) => {
    if (!encounter?.id) return;
    try {
      await handleDeleteEncounter(encounter);
    } catch (error) {
      console.error(error);
    }
  };

  // records
  const recordsDateRange = ref({
    start: subDays(new Date(), 7).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });
  const { data: recordsPaginated } = useRecords(
    computed(() => ({
      patient: get(patient)?.id,
      createdAt: {
        $gte: startOfDay(new Date(recordsDateRange.value.start)).getTime(),
        $lte: endOfDay(new Date(recordsDateRange.value.end)).getTime(),
      },
    })),
    {
      enabled: q => !!q?.patient,
      pagination: { pageSize: 100 },
      select: r => omit(r, 'encounter', 'patientAccount', 'creatorRoles', 'createdByDetails'),
    },
  );
  const records = computed(() => get(recordsPaginated)?.data || []);

  // invoices
  const invoicesDateRange = ref({
    start: subDays(new Date(), 7).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });
  const { data: invoicesPaginated } = useInvoices(
    computed(() => ({
      subject: get(patient)?.id,
      createdAt: {
        $gte: startOfDay(new Date(invoicesDateRange.value.start)).getTime(),
        $lte: endOfDay(new Date(invoicesDateRange.value.end)).getTime(),
      },
    })),
    {
      enabled: q => !!q?.subject,
    },
  );
  const invoices = computed(() => get(invoicesPaginated)?.data || []);
  const onViewInvoice = (invoice: any) => {
    if (typeof invoice === 'string') invoice = { id: invoice };
    if (!invoice?.id) return;
    router.push({
      name: 'billing-transaction-workspace',
      params: { id: invoice.id },
    });
    toggleOpen(false);
  };

  return {
    open,
    toggleOpen,
    patient,
    onSelectPatient,

    // pxcentric component
    patients: toFieldConfigOptions(usePatients()),
    onPatientChange: onSelectPatient,

    // manage tab
    editPatientFormProps,
    activeEncounter,
    onViewEncounter,
    onCreateEncounter,
    onEditPatientDetails,
    onArchivePatient,
    onCreateMedicalRecord,
    medicalRecordCrudProps,
    onBillPatient,
    onTopUpPatient,
    onViewAccountSummary,
    onViewCreditBalance,

    // visits tab
    encountersDateRange,
    encounters,
    // onViewInvoice,
    onViewEncounterLogs,
    onDeleteEncounter,

    // records tab
    recordsDateRange,
    records,

    // billing tab
    invoicesDateRange,
    invoices,
    onViewInvoice,
  };
});
