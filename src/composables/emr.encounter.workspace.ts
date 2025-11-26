import type { MaybeRef, Ref } from 'vue';
import { toRef, computed } from 'vue';
import { get } from '@vueuse/core';
import { toFieldConfigOptions } from '#/composables/utils';
import { usePatient, useEncounter, useEncounters, useRecords, useFormConfig } from './emr';
import { omit } from 'lodash-es';
import { useFormTemplates } from '#/composables/forms';
import { useIcds } from '#/composables/icd';
import { useServices } from '#/composables/services';
import { useMembers } from '#/composables/facility';
import { useMyAccountConfig } from '#/composables/myaccounts';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useDentalStatus } from '#/composables/dental';
import { useMedicineListProps, useMedicineConfigurationListProps  } from '@lfh/sdk/medicines';
import { useServiceList } from '@lfh/sdk/core';
import { useCurrentUser } from '@lfh/sdk/auth';
import { useRouter } from 'vue-router';

export interface UseEncounterWorkspaceOpts {
  encounterId?: MaybeRef<string>;
  patientId?: MaybeRef<string>;
  recordsFilter?: MaybeRef<object>;
}

export interface UseEncounterWorkspace {
  patient: Ref<any>;
  handlePatientArchive: () => any;
  handlePatientMerge: (config: any) => any;
  generatePatientQrCode: (patient?: any) => string;
  encounter: Ref<any>;
  activeEncounter: Ref<any>;
  handleEncounterEnd: (opts?: { force?: boolean }) => any;
  handleEncounterCreate: (data?: any) => any;
  encounters: Ref<any[]>;
  propsByRecordType: Record<string, any>;
  recordGroupsArrangement: Ref<Record<string, string[]>>;
  records: Ref<any>;
  recordsPagination: Ref<any>;
  onRecordCreate: (data: any) => any;
  onRecordUpdate: (item: any, data: any) => any;
  onRecordDelete: (item: any) => any;
  invalidateRecordsCache: (query?: any) => any;
}

export function useEncounterWorkspace(opts?: UseEncounterWorkspaceOpts): UseEncounterWorkspace {
  // if (!opts?.encounterId && !opts?.patientId) {
  //   throw new Error('encounterId or patientId is required');
  // }

  const router = useRouter();

  // encounter
  const encounterId = toRef(() => ({
    id: get(opts?.encounterId),
    patient: get(opts?.patientId),
    // $active: true,
    $limit: 1,
    $sort: { createdAt: -1 },
  }));
  const {
    data: encounter,
    handleCreate: handleEncounterCreateOrig,
    handleEnd: handleEncounterEnd,
  } = useEncounter(encounterId, {
    enabled: q => q?.id || q?.patient,
  });

  // active encounter of the same patient
  const { data: activeEncounter } = useEncounter(
    computed(() => ({
      patient: get(encounter)?.patient?.id,
      $active: true,
    })),
    {
      enabled: q => !!q?.patient,
    },
  );

  // patient
  const patientId = toRef(() => get(opts?.patientId) || get(encounter)?.patient?.id);
  const {
    data: patient,
    handleArchive: handlePatientArchive,
    handleMerge: handlePatientMerge,
    generateQrCode: generatePatientQrCode,
  } = usePatient(patientId);

  const activeOrganization = useActiveOrganization();
  const handleEncounterCreate = async data => {
    data = {
      type: 'outpatient',
      facility: activeOrganization.value?.id,
      patient: get(patient)?.id,
      ...data,
    };
    return handleEncounterCreateOrig(data);
  };

  // before and after encounters
  const { data: encountersBeforePaginated } = useEncounters(
    computed(() => ({
      patient: get(encounter)?.patient?.id,
      createdAt: { $lt: new Date(get(encounter)?.createdAt).getTime() },
    })),
    {
      enabled: q => !!q?.patient,
    },
  );
  const { data: encountersAfterPaginated } = useEncounters(
    computed(() => ({
      patient: get(encounter)?.patient?.id,
      createdAt: { $gt: new Date(get(encounter)?.createdAt).getTime() },
    })),
    {
      enabled: q => !!q?.patient,
    },
  );
  const encounters = computed(() => [
    ...encountersBeforePaginated.value.data,
    ...encountersAfterPaginated.value.data,
  ]);

  // account config
  const { data: accountConfig } = useMyAccountConfig();
  const { data: formConfig } = useFormConfig();
  const currentUser = useCurrentUser();

  // records
  const {
    data: recordsPaginated,
    pagination: recordsPagination,
    handleCreate: onRecordCreate,
    handleUpdate: onRecordUpdate,
    handleDelete: onRecordDelete,
    invalidateCache: invalidateRecordsCache,
  } = useRecords(
    computed(() => ({
      encounter: get(encounter)?.id,
      ...get(opts?.recordsFilter || {}),
    })),
    {
      toastActions: true,
      pagination: { pageSize: 100 },
      enabled: q => !!q?.encounter,
      select: r => omit(r, 'encounter', 'patientAccount', 'creatorRoles', 'createdByDetails'),
      parseCreate: data => ({
        ...data,
        encounter: data.encounter || get(encounter)?.id,
      }),
    },
  );
  const propsByRecordType = {
    treadmill: {
      templates: toFieldConfigOptions(useFormTemplates({ type: 'waiver' })),
    },
    audiometry: {
      members: toFieldConfigOptions(useMembers({ roles: 'doctor' })),
    },
    'ambulatory-bp-monitoring': {
      templates: toFieldConfigOptions(useFormTemplates({ type: 'general' })),
    },
    'physical-therapy': {
      templates: toFieldConfigOptions(useFormTemplates({ type: 'general' })),
    },
    'ape-report': {
      templates: toFieldConfigOptions(useFormTemplates({ type: 'ape-report' })),
    },
    claims: {
      templates: toFieldConfigOptions(useFormTemplates({ type: 'claims' })),
    },
    'fit-certificate': {
      templates: toFieldConfigOptions(
        useFormTemplates(
          computed(() => ({
            type: 'fit-certificate',
            // limit to current user's templates
            ...(!formConfig.value?.enableAllFormsAvailable && currentUser.value?.uid && {
              createdBy: currentUser.value.uid,
            }),
          })),
        ),
      ),
    },
    general: {
      templates: toFieldConfigOptions(
        useFormTemplates(
          computed(() => ({
            type: 'general',
            // limit to current user's templates
            ...(!formConfig.value?.enableAllFormsAvailable && currentUser.value?.uid && {
              createdBy: currentUser.value.uid,
            }),
          })),
        ),
      ),
    },
    'med-certificate': {
      templates: toFieldConfigOptions(
        useFormTemplates(
          computed(() => ({
            type: 'med-certificate',
            // limit to current user's templates
            ...(!formConfig.value?.enableAllFormsAvailable && currentUser.value?.uid && {
              createdBy: currentUser.value.uid,
            }),
          })),
        ),
      ),
    },
    'health-history': {
      questionnaires: toFieldConfigOptions(
        useFormTemplates(
          computed(() => ({
            type: 'health-history',
            // limit to current user's templates
            ...(!formConfig.value?.enableAllFormsAvailable && currentUser.value?.uid && {
              createdBy: currentUser.value.uid,
            }),
          })),
        ),
      ),
    },
    waiver: {
      templates: toFieldConfigOptions(
        useFormTemplates(
          computed(() => ({
            type: 'waiver',
            // limit to current user's templates
            ...(!formConfig.value?.enableAllFormsAvailable && currentUser.value?.uid && {
              createdBy: currentUser.value.uid,
            }),
          })),
        ),
      ),
    },
    'assessment/diagnosis': {
      icdCodes: toFieldConfigOptions(useIcds()),
    },
    'lab-test-order': {
      icdCodes: toFieldConfigOptions(useIcds()),
      tests: [], // Diagnostic functionality removed
    },
    'imaging-test-order': {
      icdCodes: toFieldConfigOptions(useIcds()),
      tests: [], // Diagnostic functionality removed
    },
    'medical-procedure': {
      icdCodes: toFieldConfigOptions(useIcds()),
      procedures: toFieldConfigOptions(useServices({ type: 'clinical-procedure' })),
      providers: toFieldConfigOptions(useMembers({ roles: 'doctor' })),
    },
    'medical-procedure-order': {
      icdCodes: toFieldConfigOptions(useIcds()),
      procedures: toFieldConfigOptions(useServices({ type: 'clinical-procedure' })),
    },
    'dental-note/baseline': {
      customStatuses: toFieldConfigOptions(useDentalStatus({ stages: 'baseline' })),
      statusOptions: toFieldConfigOptions(
        useDentalStatus({ stages: 'baseline' }, { fixtures: true }),
      ),
      diagnosisOptions: toFieldConfigOptions(useIcds()),
      servicesOptions: toFieldConfigOptions(useServices({ type: 'dental' })),
      onGotoSettings: () => router.push({ name: 'settings-emr-dental-statuses' }),
    },
    'dental-note/order': {
      customStatuses: toFieldConfigOptions(useDentalStatus({ stages: 'order' })),
      statusOptions: toFieldConfigOptions(useDentalStatus({ stages: 'order' }, { fixtures: true })),
      diagnosisOptions: toFieldConfigOptions(useIcds()),
      servicesOptions: toFieldConfigOptions(useServices({ type: 'dental' })),
      onGotoSettings: () => router.push({ name: 'settings-emr-dental-statuses' }),
    },
    'dental-note/result': {
      customStatuses: toFieldConfigOptions(useDentalStatus({ stages: 'result' })),
      statusOptions: toFieldConfigOptions(
        useDentalStatus({ stages: 'result' }, { fixtures: true }),
      ),
      diagnosisOptions: toFieldConfigOptions(useIcds()),
      servicesOptions: toFieldConfigOptions(useServices({ type: 'dental' })),
      onGotoSettings: () => router.push({ name: 'settings-emr-dental-statuses' }),
    },
    'medication-order': {
      medicines: toFieldConfigOptions(useServiceList(useMedicineListProps({ cache: false, query: { $limit: 100 } }))),
      favoriteMedicines: toFieldConfigOptions(useServiceList(useMedicineConfigurationListProps({ cache: false }))),
      useTabularView: computed(() => accountConfig.value?.prescription?.layout === 'tabular'),
      icdCodes: toFieldConfigOptions(useIcds()),
    },
  };

  const recordGroupsArrangement = computed(() => accountConfig.value?.recordGroupsArrangement);

  return {
    patient,
    handlePatientArchive,
    handlePatientMerge,
    generatePatientQrCode,
    activeEncounter,
    encounter: computed(() => {
      if (!get(encounter)) return;
      return { ...get(encounter), patient: get(patient) };
    }),
    handleEncounterEnd,
    handleEncounterCreate,
    encounters,
    propsByRecordType,
    recordGroupsArrangement,
    records: recordsPaginated,
    recordsPagination,
    onRecordCreate,
    onRecordUpdate,
    onRecordDelete,
    invalidateRecordsCache,
  };
}
