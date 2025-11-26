<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useScheduleListProps as useList } from '@lfh/sdk/booking';
import { BookingScheduleCreateForm, BookingScheduleEditForm } from '@lfh/ui/components/booking';
import { toast } from '@lfh/ui/components/data/toast';
import { useSchedules, fromRawSchedule } from '#/composables/bookings';
import { ref, computed } from 'vue';

const props = useService(
  useList({
    includeRaw: true,
  }),
  {
    onCreated: () => {
      toast.success('Schedule created');
    },
    onUpdated: () => {
      toast.success('Schedule updated');
    },
    onFailed: (error: any) => {
      toast.error(error.message);
    },
  },
);
props.fieldConfig.items.properties.label.itemSearch = true;
props.fieldConfig.items.properties.label.itemSort = true;

const { handleCreate, handleUpdate } = useSchedules(undefined, { enabled: () => false });
props.onCreate = handleCreate;

// Reactive reference to store the current edit form data
const editFormData = ref({});

// Custom update handler that properly passes the form data
props.onUpdate = (item, data) => {
  // The DataTable passes the data as the second parameter when using custom forms
  // Make sure we have both item and data
  if (item && data) {
    return handleUpdate(item, data);
  } else {
    throw new Error('Invalid update parameters');
  }
};

// Handler for when edit dialog opens
props.onEditTrigger = (item) => {
  // Initialize the form data when opening the edit dialog
  editFormData.value = fromRawSchedule(item.raw);
};

// Helper function to format time slots for display
const formatTimeSlots = (availabilities) => {
  if (!availabilities || !Array.isArray(availabilities)) return '';
  
  // Group availabilities by day
  const dayMap = {
    monday: 'M',
    tuesday: 'T',
    wednesday: 'W',
    thursday: 'Th',
    friday: 'F',
    saturday: 'S',
    sunday: 'Su'
  };
  
  const groupedByDay = {};
  
  availabilities.forEach(slot => {
    if (slot.days && slot.days.length > 0) {
      const day = slot.days[0];
      if (!groupedByDay[day]) {
        groupedByDay[day] = [];
      }
      
      // Extract time from ISO format
      const formatTime = (isoTime) => {
        if (!isoTime) return '';
        const match = isoTime.match(/T(\d{2}):(\d{2})/);
        if (match) {
          const hour = parseInt(match[1]);
          const minute = match[2];
          const period = hour >= 12 ? 'pm' : 'am';
          const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
          return `${hour12}:${minute}${period}`;
        }
        return '';
      };
      
      const startTime = formatTime(slot.startTime);
      const endTime = formatTime(slot.endTime);
      if (startTime && endTime) {
        groupedByDay[day].push(`${startTime}-${endTime}`);
      }
    }
  });
  
  // Format output
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const output = [];
  
  days.forEach(day => {
    if (groupedByDay[day] && groupedByDay[day].length > 0) {
      output.push(`${dayMap[day]} - ${groupedByDay[day].join(', ')}`);
    }
  });
  
  return output.join('\n');
};
</script>

<template>
  <Page title="Schedules" subtitle="Manage staff availability schedules and time slots">
    <DataTable
      v-bind="props"
      create-dialog-class="min-w-4xl"
      edit-dialog-class="min-w-4xl"
      create-action
      edit-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ containerClass, submit }">
        <BookingScheduleCreateForm :container-class="containerClass" @submit="submit" />
      </template>
      <template #edit-form="{ containerClass, item, submit }">
        <BookingScheduleEditForm
          v-model="editFormData"
          :container-class="containerClass"
          @submit="submit"
        />
      </template>
      <template #cell-timeSlots="{ item }">
        <div class="whitespace-pre-line text-sm">
          {{ formatTimeSlots(item.raw?.availabilities) }}
        </div>
      </template>
    </DataTable>
  </Page>
</template>
