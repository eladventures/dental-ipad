<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { ClinicStatusCard } from '@lfh/ui/components/organization/status';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useActiveFacility } from '#/composables/facility';
import { useClinicAttendance } from '#/composables/attendance';
import { format } from 'date-fns';
import { computed } from 'vue';

const { data } = useActiveFacility();
const { 
  isClinicOpen, 
  canOpenClinic, 
  canCloseClinic, 
  openClinic: openClinicBase, 
  closeClinic: closeClinicBase, 
  isLoading,
  attendanceHistory,
  refreshHistory,
  isLoadingHistory
} = useClinicAttendance();

// Wrap open/close functions to refresh history after success
const openClinic = async () => {
  const success = await openClinicBase();
  if (success) {
    // Refresh the attendance history table
    await refreshHistory();
  }
  return success;
};

const closeClinic = async () => {
  const success = await closeClinicBase();
  if (success) {
    // Refresh the attendance history table
    await refreshHistory();
  }
  return success;
};

// Format date helper
const formatDateTime = (date: string | Date | null) => {
  if (!date) return '-';
  return format(new Date(date), 'MMM dd, yyyy hh:mm a');
};

// Format name helper
const formatPersonName = (person: any) => {
  if (!person || !person.name) return '-';
  const { firstName = '', middleName = '', lastName = '' } = person.name;
  const middle = middleName ? ` ${middleName}` : '';
  return `${firstName}${middle} ${lastName}`.trim() || '-';
};

// Field configuration for DataTable
const fieldConfig = {
  name: 'clocks',
  type: 'array' as const,
  items: {
    type: 'object' as const,
    properties: {
      startAt: {
        name: 'startAt',
        type: 'datetime' as const,
        label: 'Opening Time',
        format: (value: any) => formatDateTime(value),
      },
      startedBy: {
        name: 'startedBy',
        type: 'object' as const,
        label: 'Opened By',
      },
      endAt: {
        name: 'endAt',
        type: 'datetime' as const,
        label: 'Closing Time',
        format: (value: any) => formatDateTime(value),
      },
      endedBy: {
        name: 'endedBy',
        type: 'object' as const,
        label: 'Closed By',
      },
    },
  },
};

// Convert attendance history to DataTable props
const dataTableProps = computed(() => {
  return {
    items: attendanceHistory.value?.data || [],
    fieldConfig,
    loading: isLoadingHistory.value,
    selectable: false,
    searchable: false,
    visibleColumns: ['startAt', 'startedBy', 'endAt', 'endedBy'],
    pagination: {
      page: 1,
      pageSize: 20,
    },
    total: attendanceHistory.value?.total || 0,
    onRefresh: refreshHistory,
  };
});
</script>

<template>
  <Page title="Clinic Status" subtitle="Manage your clinic's open and closed status">
    <div class="space-y-6">
      <ClinicStatusCard
        :organization-name="data?.name || 'Clinic'"
        :organization-description="data?.description"
        :organization-image="data?.logo || data?.picURL"
        :is-open="isClinicOpen"
        :can-open="canOpenClinic"
        :can-close="canCloseClinic"
        :loading="isLoading"
        :on-open="openClinic"
        :on-close="closeClinic"
      />
      
      <div>
        <h3 class="text-lg font-semibold mb-4">Attendance History</h3>
        <DataTable refresh-action v-bind="dataTableProps">
          <!-- Custom cell for startedBy -->
          <template #cell-startedBy="{ item }">
            {{ formatPersonName(item.startedBy) }}
          </template>
          
          <!-- Custom cell for endedBy -->
          <template #cell-endedBy="{ item }">
            {{ formatPersonName(item.endedBy) }}
          </template>
        </DataTable>
      </div>
    </div>
  </Page>
</template>