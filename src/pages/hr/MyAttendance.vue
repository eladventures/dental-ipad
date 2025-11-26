<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { Button } from '@lfh/ui/components/ui/button';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useHrisAttendanceListProps as useList } from '@lfh/sdk/hris';
import { useCurrentUser } from '@lfh/sdk/auth';
import { computed } from 'vue';
import { RefreshCw } from 'lucide-vue-next';

const currentUser = useCurrentUser();
const query = computed(() => ({
  uid: currentUser.value?.uid,
}));
const props = useService(useList({ query }));
props.fieldConfig.items.properties.user.itemFilter = false;
</script>

<template>
  <Page title="My Attendance" subtitle="View and manage your attendance records">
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
