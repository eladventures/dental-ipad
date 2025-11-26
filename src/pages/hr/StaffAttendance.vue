<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { Button } from '@lfh/ui/components/ui/button';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useHrisAttendanceListProps as useList } from '@lfh/sdk/hris';
import { RefreshCw } from 'lucide-vue-next';

const props = useService(useList({}));
</script>

<template>
  <Page
    title="Staff Attendance"
    subtitle="Monitor and manage staff attendance records"
    description="Comprehensive personnel time tracking system - monitor staff clock-in and clock-out times, track attendance patterns across departments, identify tardiness or absence trends, generate time reports for payroll purposes, manage time-off requests, maintain accurate working hour records, and ensure proper documentation of all staff attendance for regulatory compliance"
  >
    <template #top-right>
      <Button variant="outline" size="sm" @click="props.ds.refetch">
        <RefreshCw :size="16" class="mr-2" />
        Refresh
      </Button>
    </template>
    <DataTable
      v-bind="props"
      refresh-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
