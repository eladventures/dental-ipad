<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useQueueItemListProps as useList } from '@lfh/sdk/queueing';
import { useRouter } from 'vue-router';
import { Badge } from '@lfh/ui/components/ui/badge';

const router = useRouter();

const props = useService(
  useList({
    includeQueueing: true,
    includeBilling: true,
    query: {
      $active: true,
    },
  }),
);

const handleView = item => {
  router.push({
    name: 'registration-active-journeys-journey',
    params: { id: item.trail || item.id },
  });
};

// Get custom color classes for each status
const getStatusColorClass = (status: string) => {
  switch (status) {
    case 'active':
      return 'bg-blue-500 text-white hover:bg-blue-600'; // Blue for active
    case 'started':
      return 'bg-[#7fad33] text-white hover:bg-[#7fad33]/80'; // Green for started/in-progress
    case 'pending':
      return 'bg-yellow-500 text-white hover:bg-yellow-600'; // Yellow for pending
    case 'deferred':
    case 'postponed':
      return 'bg-orange-500 text-white hover:bg-orange-600'; // Orange for deferred/postponed
    case 'rejected':
      return 'bg-red-500 text-white hover:bg-red-600'; // Red for rejected
    case 'finished':
      return 'bg-gray-500 text-white hover:bg-gray-600'; // Gray for finished
    default:
      return 'bg-slate-500 text-white hover:bg-slate-600'; // Slate for unknown
  }
};

// Get display label for status
const getStatusLabel = (status: string) => {
  switch (status) {
    case 'active':
      return 'Active';
    case 'started':
      return 'Started';
    case 'pending':
      return 'Pending';
    case 'deferred':
    case 'postponed':
      return 'Postponed';
    case 'rejected':
      return 'Rejected';
    case 'finished':
      return 'Finished';
    default:
      return status || 'Unknown';
  }
};
</script>

<template>
  <Page
    title="Active Journeys"
    subtitle="Manage active patient journeys"
    description="Comprehensive patient visit tracking system - monitor patients currently receiving care, track ongoing services and procedures, manage patient flow through various departments, visualize patient journey progression, coordinate interdepartmental handoffs, identify bottlenecks in the care process, and ensure efficient care delivery for all active patient visits"
  >
    <DataTable
      v-bind="props"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
      view-action
      refresh-action
      scrollable-table
      :view-action-handler="handleView"
    >
      <template #cell-status="{ item }">
        <Badge 
          variant="outline"
          :class="getStatusColorClass(item.status)"
        >
          {{ getStatusLabel(item.status) }}
        </Badge>
      </template>
    </DataTable>
  </Page>
</template>
