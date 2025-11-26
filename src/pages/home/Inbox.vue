<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListService } from '@lfh/sdk/core';
import { useNotificationList as useList, useNotificationsTailed  } from '@lfh/sdk/notifications';
import { useActiveOrganizationMembership } from '@lfh/sdk/organizations';
import { toast } from '@lfh/ui/components/data/toast';

const activeMembership = useActiveOrganizationMembership();
const props = useDataTableFromListService(
  useList({
    query: {
      organization: activeMembership.value?.organization,
    },
  }),
);

// notifs
const { markAsRead: markNotifAsRead, markAllAsRead: markAllNotifsAsRead } = useNotificationsTailed({
  pageSize: 1,
});
props.actions.push({
  name: 'markAllAsRead',
  priority: 'primary',
  scope: 'all',
  handler: () =>
    markAllNotifsAsRead().catch(error => {
      console.error(error);
      toast.error('Failed to mark all notifications as read');
    }),
});
props.actions.push({
  name: 'markAsRead',
  scope: 'item',
  visible: item => !item.read,
  handler: item =>
    item?.id &&
    markNotifAsRead(item.id).catch(error => {
      console.error(error);
      toast.error('Failed to mark notification as read');
    }),
});
</script>

<template>
  <Page
    title="Notifications"
    subtitle="Monitor important notifications and updates from your entire facility"
    description="Centralized communication hub for healthcare professionals - receive time-sensitive alerts and notifications, track message threads with colleagues, monitor system updates, receive patient-related communications, prioritize incoming information, maintain communication audit trails, and stay informed of all important developments across your healthcare facility"
  >
    <DataTable
      v-bind="props"
      refresh-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
