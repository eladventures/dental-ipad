<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, useServiceList } from '@lfh/sdk/core';
import { useEventTypeListProps as useList, useScheduleListProps } from '@lfh/sdk/booking';
import { BookingEventCreateForm } from '@lfh/ui/components/booking';
import { useMembers } from '#/composables/facility';
import { toFieldConfigOptions } from '#/composables/utils';
import { useRouter } from 'vue-router';

const props = useService(useList());
props.fieldConfig.items.properties.title.itemSearch = true;
props.fieldConfig.items.properties.title.itemSort = true;

const members = toFieldConfigOptions(useMembers());
const schedules = toFieldConfigOptions(useServiceList(useScheduleListProps()));

const router = useRouter();
const onSetupPaymentGateway = () => {
  router.push({ name: 'settings-booking-setup' });
};
</script>

<template>
  <Page title="Event Types" subtitle="Configure appointment types and their settings">
    <DataTable
      v-bind="props"
      create-dialog-class="min-w-3xl"
      edit-dialog-class="min-w-3xl"
      create-action
      edit-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ containerClass, submit }">
        <BookingEventCreateForm
          variant="create"
          :container-class="containerClass"
          :members="members"
          :schedules="schedules"
          @submit="submit"
          @setup-payment-gateway="onSetupPaymentGateway"
        />
      </template>
      <template #edit-form="{ containerClass, item, submit }">
        <BookingEventCreateForm
          variant="edit"
          :members="members"
          :schedules="schedules"
          :container-class="containerClass"
          :initial-value="item"
          :model-value="item"
          @submit="submit"
          @setup-payment-gateway="onSetupPaymentGateway"
        />
      </template>
    </DataTable>
  </Page>
</template>
