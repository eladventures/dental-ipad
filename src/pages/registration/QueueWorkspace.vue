<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { QueueList } from '@lfh/ui/components/registration/queue-list';
import { AccommodatePanel } from '@lfh/ui/components/registration/accommodate-panel';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@lfh/ui/components/ui/resizable';
import { toRef, computed } from 'vue';
import { useQueueWorkspace, useQueues } from '#/composables/queueing';
import { usePatientCentric } from '#/composables/pxcentric';
import { useEncounters, useRecords, usePatients } from '#/composables/emr';
import { toFieldConfigOptions } from '#/composables/utils';
import {
  useHmos,
  useGovernments,
  usePartnerCompanies,
  useInsurances,
} from '#/composables/organizations';
import { toast } from '@lfh/ui/components/data/toast';
import { useServices } from '#/composables/services';
import { useMembers } from '#/composables/facility';
import { useIcds } from '#/composables/icd';
import { alert } from '@lfh/ui/components/data/alert';
import { useClinicAttendance } from '#/composables/attendance';

const props = defineProps<{
  queueId: string;
}>();

const {
  requireDeferReason,
  requireCancelReason,
  queue,
  queuesOpts,
  onChangeQueue,
  qItem,
  qItemSubject,
  qItemUpdate,
  qItemUpdateTrail,
  qItemsActivePaginated,
  qItemsPostponedPaginated,
  onQueueTrailCreate,
  onQueueItemServe,
  onQueueItemFinish,
  onQueueItemCancel,
  onQueueItemPostpone,
  onQueueItemRequeue,
  onQueueItemMoveUp,
  onQueueItemMoveDown,
  subjectsOpts,
  subjectProfileFormProps,
  onSubjectSelect,
  onSubjectCreate,
  isActionLoading,
} = useQueueWorkspace(toRef(props, 'queueId'), {
  queuesFilter: { type: { $in: ['receptionist'] } },
});

const { onSelectPatient: onPxCentricSelectPatient } = usePatientCentric();

// Extract handleUpdate from usePatients
const { handleUpdate } = usePatients({}, { enabled: () => false });

// Get clinic attendance status
const { isClinicOpen } = useClinicAttendance();

// Get organization options for edit form
const insurances = toFieldConfigOptions(useInsurances());
const governments = toFieldConfigOptions(useGovernments());
const hmos = toFieldConfigOptions(useHmos());
const companies = toFieldConfigOptions(usePartnerCompanies());

const patientCardProps = {
  onOpenRecordSummary: () => {
    onPxCentricSelectPatient(qItemSubject.value);
  },
  onCheckEligibility: async (hmo: any, patient: any) => {
    console.log('Check eligibility for:', patient, hmo);
    if (!hmo?.organization?.id || !patient?.id) {
      console.error('HMO or patient ID is missing for eligibility check');
      return;
    }
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate async operation
    const pxname = [patient.name?.firstName, patient.name?.middleName].filter(Boolean).join(', ');
    await alert({
      title: 'Eligibility Check',
      message: `Eligibility check for ${pxname} in ${hmo.organization.name}: ACTIVE`,
    });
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
  editAction: true,
  insurances,
  governments,
  hmos,
  companies,
};

// encounters
const { data: encountersPaginated } = useEncounters(
  computed(() => ({
    patient: qItemSubject.value?.id,
  })),
  {
    enabled: q => !!q?.patient,
  },
);

// Verify patient phase
const onSelectPatient = px => onSubjectSelect(px, qItem.value);
const onCreatePatient = () => onSubjectCreate(qItemSubject.value, qItem.value);

// Services section
const consultationDialogProps = {
  services: toFieldConfigOptions(
    useServices({ type: 'clinical-consultation' }, { includeCoverages: true }),
  ),
  doctors: toFieldConfigOptions(useMembers({ roles: 'doctor' }, { includeQueues: true })),
  queues: toFieldConfigOptions(useQueues({ type: 'doctor' })),
};
const imagingDialogProps = {
  orders: toFieldConfigOptions(
    useRecords(
      computed(() => ({
        patient: qItemSubject.value?.id,
        type: 'imaging-test-order',
      })),
      {
        enabled: q => !!q?.patient,
      },
    ),
  ),
  icdCodes: toFieldConfigOptions(useIcds()),
  services: toFieldConfigOptions(
    useServices(
      {
        type: 'diagnostic',
        subtype: 'imaging',
        ref: { $exists: true },
      },
      { includeCoverages: true },
    ),
  ),
  queues: toFieldConfigOptions(useQueues({ type: 'imaging' })),
};
const laboratoryDialogProps = {
  orders: toFieldConfigOptions(
    useRecords(
      computed(() => ({
        patient: qItemSubject.value?.id,
        type: 'lab-test-order',
      })),
      {
        enabled: q => !!q?.patient,
      },
    ),
  ),
  icdCodes: toFieldConfigOptions(useIcds()),
  services: toFieldConfigOptions(
    useServices(
      {
        type: 'diagnostic',
        subtype: 'lab',
        ref: { $exists: true },
      },
      { includeCoverages: true },
    ),
  ),
  queues: toFieldConfigOptions(useQueues({ type: 'lab' })),
};
const nurseTherapistDialogProps = {
  queues: toFieldConfigOptions(
    useQueues({
      type: { $in: ['nurse', 'therapist'] },
    }),
  ),
};
const procedureDialogProps = {
  orders: toFieldConfigOptions(
    useRecords(
      computed(() => ({
        patient: qItemSubject.value?.id,
        type: 'medical-procedure-order',
      })),
      {
        enabled: q => !!q?.patient,
      },
    ),
  ),
  icdCodes: toFieldConfigOptions(useIcds()),
  services: toFieldConfigOptions(
    useServices({ type: 'clinical-procedure' }, { includeCoverages: true }),
  ),
  doctors: toFieldConfigOptions(useMembers({ roles: 'doctor' }, { includeQueues: true })),
  queues: toFieldConfigOptions(
    useQueues({
      type: { $in: ['procedure'] },
    }),
  ),
};
const pmeDialogProps = {
  services: toFieldConfigOptions(useServices({ type: 'pe' }, { includeCoverages: true })),
  doctors: toFieldConfigOptions(useMembers({ roles: 'doctor' })),
  queues: toFieldConfigOptions(useQueues()),
};
</script>

<template>
  <Page class="p-0 flex flex-row">
    <ResizablePanelGroup direction="horizontal">
      <ResizablePanel :default-size="30" :min-size="20" class="h-[calc(100vh-64px)]">
        <QueueList
          class="w-full h-full"
          :queue="queue"
          :queues="queuesOpts"
          :queue-items-active="qItemsActivePaginated.data"
          :queue-items-active-total="qItemsActivePaginated.total"
          :queue-items-postponed="qItemsPostponedPaginated.data"
          :queue-items-postponed-total="qItemsPostponedPaginated.total"
          :subjects="subjectsOpts"
          subject-label="Patient"
          enable-subject-enqueue
          :subject-profile-form-props="subjectProfileFormProps"
          :queue-item-cancel-requires-reason="requireCancelReason"
          :queue-item-postpone-requires-reason="requireDeferReason"
          :is-action-loading="isActionLoading"
          :is-clinic-closed="!isClinicOpen"
          @subject-select="onSubjectSelect"
          @subject-create="onSubjectCreate"
          @queue-change="onChangeQueue"
          @queue-item-serve="onQueueItemServe"
          @queue-item-finish="onQueueItemFinish"
          @queue-item-cancel="onQueueItemCancel"
          @queue-item-postpone="onQueueItemPostpone"
          @queue-item-requeue="onQueueItemRequeue"
          @queue-item-move-up="onQueueItemMoveUp"
          @queue-item-move-down="onQueueItemMoveDown"
        />
      </ResizablePanel>
      <ResizableHandle with-handle />
      <ResizablePanel :min-size="30">
        <AccommodatePanel
          class="h-full w-full"
          :queue-item="qItem"
          :patient="qItemSubject"
          :patients="subjectsOpts"
          :patient-card-props="patientCardProps"
          :encounters="encountersPaginated.data"
          :consultation-dialog-props="consultationDialogProps"
          :imaging-dialog-props="imagingDialogProps"
          :laboratory-dialog-props="laboratoryDialogProps"
          :nurse-therapist-dialog-props="nurseTherapistDialogProps"
          :procedure-dialog-props="procedureDialogProps"
          :pme-dialog-props="pmeDialogProps"
          :on-items-change="qItemUpdateTrail"
          :on-submit="onQueueTrailCreate"
          @select-patient="onSelectPatient"
          @create-patient="onCreatePatient"
        />
      </ResizablePanel>
    </ResizablePanelGroup>
  </Page>
</template>
