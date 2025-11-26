<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useServiceProviderCommissionListProps as useList } from '@lfh/sdk/services';
import { ServiceProviderForm } from '@lfh/ui/components/billing/service-provider';
import { toFieldConfigOptions } from '#/composables/utils';
import { useMembers } from '#/composables/facility';
import { useServices } from '#/composables/services';

const props = useService(useList());

const members = toFieldConfigOptions(useMembers());
const services = toFieldConfigOptions(useServices());
</script>

<template>
  <Page title="Service Providers" subtitle="Manage service providers and their specialties">
    <DataTable
      v-bind="props"
      create-action
      edit-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <ServiceProviderForm
          variant="create"
          :providers="members"
          :services="services"
          @submit="submit"
        />
      </template>
      <template #edit-form="{ item, submit }">
        <ServiceProviderForm
          variant="edit"
          :initial-value="item"
          :providers="members"
          :services="services"
          @submit="submit"
        />
      </template>
    </DataTable>
  </Page>
</template>
