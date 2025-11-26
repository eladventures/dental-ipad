<script setup lang="ts">
import { Badge } from '@lfh/ui/components/ui/badge';
import { BookingPreview } from '@lfh/ui/components/booking/booking';
import { computed, ref, markRaw, onMounted, toRef  } from 'vue';
import { confirm, prompt } from '@lfh/ui/components/data/alert';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { FolderX, Trash2, UserPlus, UserX, Check, CheckCheck, CirclePlus } from 'lucide-vue-next';
import { Page } from '@lfh/ui/layouts/page';
import { SearchMenu } from '@lfh/ui/components/data/search';
import { SearchQueueMenu } from '@lfh/ui/components/queueing/queue';
import { toast } from '@lfh/ui/components/data/toast';
import { toFieldConfigOptions } from '#/composables/utils';
import { useAppMeta } from '#/composables/app';
import { useBookingListProps as useList, useCalcom } from '@lfh/sdk/booking';
import { useCalendar } from '#/composables/bookings';
import { useDataTableFromListProps as useService, formatPersonName } from '@lfh/sdk/core';
import { usePatient } from '#/composables/emr.patients';
import { usePatients } from '#/composables/emr';
import { useQueues } from '#/composables/queueing';
import { useRouter } from 'vue-router';
import { startCase } from 'lodash-es';

const rprops = defineProps<{
  action?: string;
  patient?: string;
  tag?: string;
}>();
const props = useService(
  useList({
    tag: toRef(rprops, 'tag'),
  }),
);

const queuesOpts = toFieldConfigOptions(
  useQueues(
    {
      // type: { $in: ['receptionist'] },
    },
    {
      includeWritersAttendance: true,
    },
  ),
);

const onStartConsult = async (item, queue) => {
  try {
    queue ||= await prompt({
      title: 'Accommodate Booking',
      message: 'Select a queue to accommodate this booking:',
      fieldConfig: {
        input: {
          component: markRaw(SearchQueueMenu),
          validate: 'required',
          props: {
            options: queuesOpts,
          },
        },
      },
    });
    if (!queue?.id) return;
    await props.ds.enqueue(item, { queue });
    toast.success('Booking accommodated');
  } catch (error) {
    console.error('Failed to accommodate booking', error);
    toast.error(`Failed to accommodate booking. ${error.message}`);
  }
};

props.visibleColumns = props.visibleColumns.filter(column => column !== 'responses');
props.actions.push(
  ...[
    {
      name: 'confirm',
      label: 'Approve',
      scope: 'item',
      visible: item => item.status === 'pending',
      icon: Check,
      priority: 'primary',
      handler: async item => {
        try {
          const confirmed = await confirm('Are you sure you want to approve this booking?');
          if (!confirmed) return;
          await props.ds.confirm(item);
          toast.success('Booking approved');
        } catch (error) {
          console.error('Failed to approve booking', error);
          toast.error(`Failed to approve booking. ${error.message}`);
        }
      },
    },
    {
      name: 'enqueue',
      label: 'Accommodate',
      scope: 'item',
      visible: item => item.status === 'accepted',
      icon: CirclePlus,
      priority: 'primary',
      handler: async item => onStartConsult(item),
    },
    {
      name: 'complete',
      label: 'Mark Complete',
      scope: 'item',
      visible: item => item.status === 'accepted',
      icon: CheckCheck,
      priority: 'primary',
      handler: async item => {
        try {
          const confirmed = await confirm(
            'Are you sure you want to mark this booking as complete?',
          );
          if (!confirmed) return;
          await props.ds.complete(item);
          toast.success('Booking marked as complete');
        } catch (error) {
          console.error('Failed to mark booking as complete', error);
          toast.error(`Failed to mark booking as complete. ${error.message}`);
        }
      },
    },
    {
      name: 'reject',
      priority: 'danger',
      visible: item => item.status === 'pending',
      icon: FolderX,
      scope: 'item',
      handler: async item => {
        try {
          const reason = await prompt({
            title: 'Reject Booking',
            message: 'Enter a reason for rejecting this booking:',
          });
          await props.ds.reject(item, { reason });
          toast.success('Booking rejected');
        } catch (error) {
          console.error('Failed to reject booking', error);
          toast.error(`Failed to reject booking. ${error.message}`);
        }
      },
    },
    {
      name: 'cancel',
      priority: 'danger',
      visible: item => item.status === 'pending',
      icon: Trash2,
      scope: 'item',
      handler: async item => {
        try {
          const confirmed = await confirm('Are you sure you want to cancel this booking?');
          if (!confirmed) return;
          await props.ds.cancel(item);
          toast.success('Booking cancelled');
        } catch (error) {
          console.error('Failed to cancel booking', error);
          toast.error(`Failed to cancel booking. ${error.message}`);
        }
      },
    },
  ],
);

const { embedInline } = useCalcom();
const { calcomOriginUrl } = useAppMeta();
const { data: calendar } = useCalendar();
const subjectsOpts = toFieldConfigOptions(usePatients());
const subject = ref();
const onSubjectSelect = async sub => {
  if (!calendar.value) {
    toast.error('No calendar found');
    return;
  }
  subject.value = sub;

  // reset mount point
  const element = globalThis.document.getElementById('calcom-booking-dialog-mount-point');
  if (element) element.innerHTML = '';

  // mount inline
  const embedopts = {
    originUrl: calcomOriginUrl.value,
    calLink: calendar.value.id,
    config: {
      subjectId: sub.id,
      email: sub.contact?.email,
      sex: sub.sex,
      name: [sub.name?.firstName, sub.name?.lastName].filter(Boolean).join(' '), // full name
    },
    bookingSuccessful: async evt => {
      const callsMap = (onSubjectSelect._callsMap ||= new Map());
      if (callsMap.has(evt.booking.id)) return;
      callsMap.set(evt.booking.id, true);
      try {
        await props.ds.sync({
          provider: 'calcom',
          providerId: evt.booking.id,
        });
        toast.success('Booked successfully');
      } catch (error) {
        console.error('Failed to book', error);
        toast.error(`Failed to book. ${error.message}`);
      }
    },
  };

  console.warn('embedopts', embedopts, sub);
  embedInline('#calcom-booking-dialog-mount-point', embedopts);
};

const statusColorMap: Record<string, { label: string; color: string }> = {
  pending: {
    label: 'Pending',
    color: 'bg-yellow-500 hover:bg-yellow-500/80',
  },
  accepted: {
    label: 'Accepted',
    color: 'bg-[#7fad33] hover:bg-[#7fad33]/80',
  },
  completed: {
    label: 'Completed',
    color: 'bg-blue-500 hover:bg-blue-500/80',
  },
  cancelled: {
    label: 'Cancelled',
    color: 'bg-red-500 hover:bg-red-500/80',
  },
  rejected: {
    label: 'Rejected',
    color: 'bg-red-500 hover:bg-red-500/80',
  },
};

const tableRef = ref(null);
const router = useRouter();

onMounted(async () => {
  if (rprops.action === 'create') {
    tableRef.value?.triggerCreate();
  }
  if (rprops.patient) {
    const { data: patient } = usePatient(rprops.patient);
    subject.value = patient.value;
    setTimeout(async () => {
      await onSubjectSelect(patient.value);
    }, 1000);
  }
  router.replace({ query: {} });
});

const title = computed(() => {
  if (rprops.tag) {
    const moduleName = startCase(rprops.tag);
    return `${moduleName} Bookings`;
  }
  return 'Bookings';
});
</script>

<template>
  <Page
    :title="title"
    subtitle="Schedule and manage appointments for patients and providers"
    description="Comprehensive appointment management system - schedule patient visits with appropriate providers, manage complex calendaring across multiple clinicians, track appointment statuses, handle cancellations and reschedules, send automated appointment reminders, allocate resources efficiently, visualize provider availability, and ensure optimal scheduling for all healthcare services"
  >
    <DataTable
      ref="tableRef"
      v-bind="props"
      view-action
      create-action
      delete-action
      refresh-action
      action-on-item-click="view"
      view-dialog-class="min-w-[50vw] max-h-[80vh] overflow-y-auto"
      create-dialog-class="min-w-[30vw] max-h-[80vh] overflow-y-auto"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #view-form="{ containerClass, item, triggerDialog }">
        <BookingPreview
          :model-value="item"
          :queues="queuesOpts"
          :container-class="containerClass"
          @start-consult="
            ({ booking, queue }) => onStartConsult(booking, queue).finally(triggerDialog)
          "
        />
      </template>
      <template #create-form="{ containerClass }">
        <div :class="containerClass">
          <SearchMenu
            :model-value="subject"
            class="col-span-full"
            :options="subjectsOpts"
            :placeholder="'Select Patient'"
            option-value="id"
            :option-label="item => formatPersonName(item?.name)"
            return-object
            @update:model-value="sub => onSubjectSelect(sub)"
          />
          <div v-if="!subject" class="flex flex-col gap-6 mt-10 py-8">
            <div class="flex flex-col gap-4">
              <div class="flex flex-col gap-2 items-center">
                <h3 class="font-semibold leading-none tracking-tight text-zinc-600 text-lg">
                  No Patient Selected
                </h3>
                <p class="text-sm text-zinc-500 max-w-md flex text-center">
                  Please select a patient to book an appointment
                </p>
              </div>
            </div>
          </div>
          <div
            v-else
            id="calcom-booking-dialog-mount-point"
            class="mt-2 col-span-full bg-grey-100"
          />
        </div>
      </template>
      <template #cell-status="{ item }">
        <Badge :class="statusColorMap[item.status].color">
          {{ statusColorMap[item.status].label }}
        </Badge>
      </template>
    </DataTable>
  </Page>
</template>
