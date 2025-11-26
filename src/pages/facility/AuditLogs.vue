<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useOrganizationActivityLogListProps as useListProps } from '@lfh/sdk/organizations';
import { Badge } from '@lfh/ui/components/ui/badge';
import { startCase } from 'lodash-es';

const props = useDataTableFromListProps(useListProps({}));
props.fieldConfig.items.properties.createdAt.itemSort = true;

const actionsBadgeMap: Record<string, string> = {
  create: 'bg-[#7fad33] hover:bg-[#7fad33]/80',
  update: 'bg-[#0099cc] hover:bg-[#0099cc]/80',
  delete: 'bg-destructive hover:bg-destructive/80',
};
</script>

<template>
  <Page
    title="History"
    subtitle="View facility activity logs and audit trail"
    description="Comprehensive security and compliance monitoring system - track all system interactions and changes, review user activity chronologically, identify unauthorized access attempts, document system modifications, generate audit reports for compliance purposes, investigate security incidents, and maintain detailed logs of all actions performed within your healthcare facility's digital environment"
  >
    <DataTable
      v-bind="props"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #cell-action="{ item }">
        <Badge :class="actionsBadgeMap[item.action]">
          {{ startCase(item.action) }}
        </Badge>
      </template>
    </DataTable>
  </Page>
</template>
