<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { KioskPrivacyNoticeCreateForm } from '@lfh/ui/components/registration/kiosk';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useKioskMessages as useList } from '@lfh/sdk/kiosk';

const props = useService(useList());
</script>

<template>
  <Page title="Privacy Notice" subtitle="Configure privacy notice content and display settings">
    <DataTable create-action edit-action delete-action v-bind="props">
      <template #create-form="{ submit }">
        <KioskPrivacyNoticeCreateForm @submit="submit" />
      </template>
      <template #edit-form="{ item, submit }">
        <KioskPrivacyNoticeCreateForm :model-value="props.select(item)" @submit="submit" />
      </template>
    </DataTable>
  </Page>
</template>
