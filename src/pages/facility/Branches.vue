<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useOrganizationBranchListProps as useList } from '@lfh/sdk/organizations';

const props = useService(
  useList({
    templates: true,
  }),
);
props.fieldConfig.items.properties.name.itemSearch = true;
props.fieldConfig.items.properties.name.itemSort = true;
</script>

<template>
  <Page
    title="Branches"
    subtitle="Manage your facility branches and locations"
    description="Comprehensive multi-location management system - configure different branches of your healthcare organization, manage location-specific settings, assign staff to specific facilities, track performance metrics across locations, synchronize services and inventory between branches, maintain branch-specific billing configurations, and ensure consistent operations across all your healthcare facility locations"
  >
    <DataTable
      v-bind="props"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
