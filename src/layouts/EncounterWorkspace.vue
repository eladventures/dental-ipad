<script setup lang="ts">
import PatientCentricSidebar from '#/pages/emr/PatientCentricSidebar.vue';
import TelehealthSidebar from '#/pages/emr/TelehealthSidebar.vue';
import { Blank } from '@lfh/ui/layouts/blank';
import { RouterView, useRouter, useRoute } from 'vue-router';
import { useEncounterWorkspace } from '#/composables/emr.encounter.workspace';
import { provide, computed, ref, toRef, watch } from 'vue';
import { EncounterWorkspaceHeader } from '@lfh/ui/layouts/emr';
import { Clipboard, CreditCard } from 'lucide-vue-next';
import { cn } from '@lfh/ui/utils';
import { usePatientCentric } from '#/composables/pxcentric';
import { confirm } from '@lfh/ui/components/data/alert';
import { toast } from '@lfh/ui/components/data/toast';
import { Button } from '@lfh/ui/components/ui/button';
import { QueueList } from '@lfh/ui/components/registration/queue-list';
import { Sidebar } from '@lfh/ui/components/ui/sidebar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@lfh/ui/components/ui/dialog';
import { Checkbox } from '@lfh/ui/components/ui/checkbox';
import { useQueueWorkspace } from '#/composables/queueing';
import { useTelehealth } from '#/composables/telehealth';
import { omit } from 'lodash-es';
import { useSupportChat } from '@lfh/sdk/support';
import { useActiveOrganizationMembership } from '@lfh/sdk/organizations';
import { useSdk } from '@lfh/sdk/core';

const sdk = useSdk();

// Variables for the end encounter dialog
const showEndEncounterDialog = ref(false);
const createFollowUp = ref(false);

const props = withDefaults(
  defineProps<{
    patientId?: string;
    encounterId?: string;
    queueId?: string;
    disableCreate?: boolean;
    nextStep?: string | object;
    enableEndEncounter?: boolean;
    enableBilling?: boolean;
    enableQueueing?: boolean;
    goBackRoute?: string | { name: string; params?: Record<string, any>; query?: Record<string, any> };
  }>(),
  {
    // enableBilling: true,
  },
);

const route = useRoute();
const router = useRouter();

// patient centric
const { toggleOpen: togglePxCentricOpen } = usePatientCentric();

// telehealth
const {
  open: telehealthOpen,
  room: telehealthRoom,
  toggleOpen: toggleTelehealthOpen,
  selectRoom: selectTelehealthRoom,
} = useTelehealth();

// workspace utility
const {
  encounter,
  activeEncounter,
  handleEncounterEnd,
  encounters,
  patient,
  handlePatientArchive,
  handlePatientMerge,
  generatePatientQrCode,
  records,
  propsByRecordType,
  recordGroupsArrangement,
  onRecordCreate,
  onRecordUpdate,
  onRecordDelete,
  invalidateRecordsCache,
} = useEncounterWorkspace(props);
provide('encounter-workspace', {
  disableCreate: props.disableCreate,
  patient,
  handlePatientArchive,
  handlePatientMerge,
  generatePatientQrCode,
  encounter,
  activeEncounter,
  encounters,
  handleEncounterEnd,
  records,
  propsByRecordType,
  recordGroupsArrangement,
  onRecordCreate,
  onRecordUpdate,
  onRecordDelete,
  invalidateRecordsCache,
});

// header handlers
const onGoBack = () => {
  // If goBackRoute is provided, use it
  if (props.goBackRoute) {
    try {
      // Try to parse as JSON object first
      const routeConfig = typeof props.goBackRoute === 'string' 
        ? JSON.parse(props.goBackRoute) 
        : props.goBackRoute;
      router.push(routeConfig);
    } catch {
      // If JSON parsing fails, treat as route name string
      router.push({ name: props.goBackRoute });
    }
    return;
  }
  
  // Use browser back navigation to respect the actual navigation history
  if (window.history.length > 1) {
    router.go(-1);
    return;
  }
  
  // Fallback to programmatic navigation if no history
  if (patient.value?.id) {
    router.push({
      name: 'emr-patient-encounters',
      params: { id: patient!.value.id },
    });
    return;
  }
  router.push({ name: 'emr-patients' });
};
const onChangeEncounter = (encounter: any) => {
  if (!encounter?.id) return;
  router.push({
    name: 'emr-encounter-workspace',
    query: {
      ...route.query,
      encounter: encounter.id,
    },
  });
};
const onEndEncounter = async () => {
  showEndEncounterDialog.value = true;
};
const confirmEndEncounter = async () => {
  showEndEncounterDialog.value = false;
  try {
    await handleEncounterEnd!();

    // Check if follow-up appointment was requested
    if (createFollowUp.value) {
      toast.success('Encounter ended. Creating follow-up appointment...');
      await router.push({
        name: 'booking-bookings',
        query: {
          action: 'create',
          patient: patient!.value.id,
        },
      });
      return;
    }

    toast.success('Encounter ended successfully');
    await router.push({
      name: 'emr-patient-encounters',
      params: { id: patient!.value.id },
    });
  } catch (error: any) {
    console.error('Failed to end encounter', {
      type: error.type,
      code: error.code,
      errors: error.errors,
      res: error.res,
    });
    // check if due to queue items
    if (error.res?.data?.code === 'medical-encounter/patient-in-queue') {
      const confirmed = await confirm(
        'Are you sure you want to end the encounter? There are still active queues.',
      );
      if (!confirmed) return;
      await handleEncounterEnd!({ force: true });
      if (createFollowUp.value) {
        toast.success('Encounter ended. Creating follow-up appointment...');
        await router.push({
          name: 'booking-bookings',
          query: {
            action: 'create',
            patient: patient!.value.id,
          },
        });
      }
      return;
    }
    toast.error(`Failed to end encounter. ${error.message}`);
  }
};
const cancelEndEncounter = () => {
  showEndEncounterDialog.value = false;
  createFollowUp.value = false;
};
const onClickNotification = () => {
  router.push({ name: 'home-inbox' });
};
const onClickTelehealth = async () => {
  // closed and no room selected
  if (!telehealthOpen.value && !telehealthRoom.value) {
    return selectTelehealthRoom({
      room: encounter.value?.id,
    });
  }
  // toggle open/close
  toggleTelehealthOpen();
};
const onClickPastRecords = () => {
  togglePxCentricOpen();
};
const onNextStep = async () => {
  if (!props.nextStep) return;
  
  // Check for unpaid invoices and remaining queues before finishing
  if (qItem.value?.id) {
    try {
      // Check if there's an unpaid invoice
      const encounterInvoices = await sdk.list('billing-invoices',{
        group: encounter.value?.id,
        $or: [
          { 'statusTransitions.voidedAt': { $exists: false } },
          { 'statusTransitions.voidedAt': null }
        ]
      });

      let hasUnpaidInvoice = false;
      if (encounterInvoices.data?.length) {
        hasUnpaidInvoice = encounterInvoices.data.some(invoice => {
          const amountRemaining = invoice.summary?.amountRemaining || 0;
          return amountRemaining > 0;
        });
      }

      // Check if there are remaining active queue items in the trail
      const remainingQueueItems = await sdk.list('queue-items', {
        subject: patient.value?.id,
        trail: qItem.value.trail,
        finishedAt: { $exists: false },
        order: { $exists: true },
        status: 'active'
      });

      const hasRemainingQueues = remainingQueueItems.data?.length > 1; // More than current item

      // Show validation warnings
      if (hasUnpaidInvoice || hasRemainingQueues) {
        let warningMessage = 'Warning: ';
        const issues = [];
        
        if (hasUnpaidInvoice) {
          issues.push('There is an unpaid invoice for this encounter');
        }
        
        if (hasRemainingQueues) {
          issues.push('There are remaining queues in the patient\'s trail');
        }
        
        warningMessage += issues.join(' and ') + '. ';
        warningMessage += 'Are you sure you want to proceed?';
        
        const confirmed = await confirm(warningMessage);
        if (!confirmed) return;
      } else {
        const confirmed = await confirm('Are you sure you want to proceed?');
        if (!confirmed) return;
      }
    } catch (error) {
      console.error('Error validating encounter completion:', error);
      // Fallback to basic confirmation if validation fails
      const confirmed = await confirm('Are you sure you want to proceed?');
      if (!confirmed) return;
    }

    // Proceed with finishing the queue item
    await onQueueItemFinish(qItem.value);
    await router.push({
      query: omit(route.query, 'patient', 'encounter'),
    });
    toast.success('Patient sent!');
    return;
  }
  
  // proceed to next step's route
  const routeconf = typeof props.nextStep === 'string' ? { name: props.nextStep } : props.nextStep;
  await router.push(routeconf);
};

const activeMembership = useActiveOrganizationMembership();

// queueing
const {
  requireDeferReason,
  requireCancelReason,
  queue,
  queuesOpts,
  qItem,
  qItemSubject,
  qItemsActivePaginated,
  qItemsPostponedPaginated,
  onQueueItemServe,
  onQueueItemCancel,
  onQueueItemPostpone,
  onQueueItemRequeue,
  onQueueItemMoveUp,
  onQueueItemMoveDown,
  onQueueItemFinish,
  subjectsOpts,
  onSubjectSelect,
} = useQueueWorkspace(toRef(props, 'queueId'), {
  queuesFilter: {
    type: { $in: ['doctor', 'nurse', 'therapist'] },
    $memberWriteAllowed: activeMembership.value?.id,
  },
});
watch(qItemSubject, subj => {
  if (!subj?.id) return;
  if (subj?.id === patient?.value?.id) return;
  router.push({ query: { ...route.query, patient: subj.id } });
});
const onChangeQueue = (queue: any) => router.push({ query: { ...route.query, queue: queue.id } });

// tabs
const tabs = computed(() => {
  const items: any[] = [
    {
      name: 'records',
      title: 'Records',
      icon: Clipboard,
      handler: () =>
        router.push({
          name: 'emr-encounter-workspace-records',
          query: route.query,
        }),
    },
  ];
  if (props.enableBilling) {
    items.push({
      name: 'billing',
      title: 'Billing',
      icon: CreditCard,
      handler: () =>
        router.push({
          name: 'emr-encounter-workspace-billing',
          query: route.query,
        }),
    });
  }
  return items;
});
const tabActive = ref(tabs.value[0]);

// support
const { toggleOpen: toggleSupportChat } = useSupportChat();
const onClickHelp = () => {
  toggleSupportChat(true);
};
</script>

<template>
  <Blank>
    <template v-if="enableQueueing" #sidebar>
      <Sidebar
        class="w-[400px] h-screen border-r sticky left-0 top-0 flex flex-col"
        side="left"
        collapsible="none"
      >
        <QueueList
          class="w-full"
          :queue="queue"
          :queues="queuesOpts"
          :queue-items-active="qItemsActivePaginated.data"
          :queue-items-active-total="qItemsActivePaginated.total"
          :queue-items-postponed="qItemsPostponedPaginated.data"
          :queue-items-postponed-total="qItemsPostponedPaginated.total"
          :subjects="subjectsOpts"
          subject-label="Patient"
          :queue-item-cancel-requires-reason="requireCancelReason"
          :queue-item-postpone-requires-reason="requireDeferReason"
          @subject-select="onSubjectSelect"
          @queue-change="onChangeQueue"
          @queue-item-serve="onQueueItemServe"
          @queue-item-cancel="onQueueItemCancel"
          @queue-item-postpone="onQueueItemPostpone"
          @queue-item-requeue="onQueueItemRequeue"
          @queue-item-move-up="onQueueItemMoveUp"
          @queue-item-move-down="onQueueItemMoveDown"
        />
        <!-- <div class="flex-1 overflow-y-auto">
        </div> -->
      </Sidebar>
    </template>

    <template #sidebar-right>
      <PatientCentricSidebar
        class="max-w-[400px] h-screen sticky top-0 right-0 flex flex-col bg-white border-l z-50"
      />
      <TelehealthSidebar
        class="max-w-[400px] h-screen sticky top-0 right-0 flex flex-col bg-white border-l z-50"
      />
    </template>

    <template #header>
      <EncounterWorkspaceHeader
        :patient="patient!"
        :encounter="encounter!"
        :encounters="encounters"
        :has-next-step="!!nextStep"
        :end-action="!!enableEndEncounter"
        :go-back-route="goBackRoute"
        @go-back="onGoBack"
        @next-step="onNextStep"
        @change-encounter="onChangeEncounter"
        @end-encounter="onEndEncounter"
        @click-notification="onClickNotification"
        @click-telehealth="onClickTelehealth"
        @click-past-records="onClickPastRecords"
        @click-help="onClickHelp"
      />
    </template>

    <!-- patient or encounter selected -->
    <div v-if="patient || encounter" class="min-h-screen justify-center flex flex-row bg-zinc-50">
      <div class="mt-24 w-full md:w-8/12 flex flex-col relative bg-card rounded-tr-3xl">
        <!-- tabs -->
        <div class="w-40 flex items-end absolute flex-row h-16 -mt-16">
          <button
            v-for="tab in tabs"
            :key="tab.name"
            :class="
              cn(
                'p-1 text-sm bg-card rounded-tr-3xl pl-4 pb-4 pt-3 rounded-tl-md rounded-tr-[24px] rounded-tr-[32px] rounded-tr-[28px] rounded-tr-[36px] pr-16',
                { 'bg-zinc-50': tabActive.name !== tab.name },
              )
            "
            @click="tab.handler"
          >
            <div class="flex items-center flex-row gap-2">
              <component :is="tab.icon" v-if="tab.icon" :size="12" class="text-muted-foreground" />
              <span class="text-xs text-muted-foreground font-medium">{{ tab.title }}</span>
            </div>
          </button>
        </div>

        <!-- content -->
        <RouterView />
      </div>
    </div>

    <!-- no patient or encounter selected, show empty state -->
    <div v-else-if="enableQueueing" class="flex flex-col gap-6 mt-10">
      <!-- <div class="flex justify-center">
        <Image
          alt="Image"
          :src="emptyImage"
          width="200"
          height="100"
          class="object-cover rounded-md"
        />
      </div> -->
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-2 items-center">
          <h3 class="font-semibold leading-none tracking-tight text-zinc-600 text-lg">
            No patient or encounter selected
          </h3>
          <p class="text-sm text-zinc-500 max-w-md flex text-center">
            Please select a patient or encounter to start
          </p>
        </div>
      </div>
    </div>

    <!-- no patient or encounter selected, show CTA (go back) -->
    <div v-else class="flex flex-col gap-6 mt-10">
      <!-- <div class="flex justify-center">
        <Image
          alt="Image"
          :src="emptyImage"
          width="200"
          height="100"
          class="object-cover rounded-md"
        />
      </div> -->
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-2 items-center">
          <h3 class="font-semibold leading-none tracking-tight text-zinc-600 text-lg">
            No patient or encounter selected
          </h3>
          <p class="text-sm text-zinc-500 max-w-md flex text-center">
            Please select a patient or encounter to start
          </p>
        </div>
        <div class="flex justify-center items-center h-full">
          <Button size="sm" type="button" variant="default" @click="onGoBack()"> Go back </Button>
        </div>
      </div>
    </div>

    <!-- end encounter dialog -->
    <Dialog v-model:open="showEndEncounterDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>End Encounter</DialogTitle>
          <DialogDescription> Are you sure you want to end the encounter? </DialogDescription>
        </DialogHeader>

        <div class="flex items-center space-x-2 pb-4">
          <Checkbox id="follow-up" v-model:checked="createFollowUp" />
          <label
            for="follow-up"
            class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 hover:cursor-pointer"
          >
            Create a follow-up appointment for this patient
          </label>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="cancelEndEncounter">Cancel</Button>
          <Button @click="confirmEndEncounter">End Encounter</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </Blank>
</template>
