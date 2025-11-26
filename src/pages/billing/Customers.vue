<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useCustomerListProps as useListProps } from '@lfh/sdk/billing';
import { toast } from '@lfh/ui/components/data/toast';
import { usePatients } from '#/composables/emr';
import { PatientProfile } from '@lfh/ui/components/emr/patient/patient-profile';
import { PatientProfileForm } from '@lfh/ui/components/emr/patient/profile';
import { fromRawPerson } from '#/composables/person';
import { DollarSign } from 'lucide-vue-next';
import { useRouter } from 'vue-router';

const { handleCreate, handleUpdate } = usePatients({}, { enabled: () => false });
const props = useDataTableFromListProps(
  useListProps({
    populatePersonalDetails: true,
    includeBillingCredits: true,
  }),
);
props.fieldConfig.items.properties.name.itemSearch = true;
props.visibleColumns.push('avatar');

const onCreate = async ({ triggerDialog }, data) => {
  try {
    await handleCreate(data);
    toast.success('Created customer');
    triggerDialog(false);
  } catch (error) {
    console.error('Failed to create customer', error);
    toast.error(`Failed to create customer. ${error.message}`);
  }
};
const onUpdate = async ({ triggerDialog }, item, data) => {
  try {
    await handleUpdate(item, data);
    toast.success('Updated customer');
    triggerDialog(false);
  } catch (error) {
    console.error('Failed to update customer', error);
    toast.error(`Failed to update customer. ${error.message}`);
  }
};

const router = useRouter();
props.actions.push({
  name: 'transactions',
  scope: 'item',
  icon: DollarSign,
  handler: item => {
    if (!item?.id) return;
    router.push({
      name: 'billing-customers-transactions',
      params: { id: item.id },
    });
  },
});
</script>

<template>
  <Page
    title="Customers List"
    subtitle="Review existing records, update details, or add new customers to the list"
    description="Access and manage your customer database - view comprehensive customer information, modify contact details, update billing preferences, add new clients, and maintain accurate customer records for your business operations"
  >
    <DataTable
      v-bind="props"
      create-action
      edit-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
      :create-dialog-class="['min-w-[70vw]']"
      :edit-dialog-class="['min-w-[70vw]']"
      :view-dialog-class="['min-w-[70vw]']"
    >
      <template #cell-avatar="{ item }">
        <img :src="item.avatar" class="w-10 h-10 rounded-full" />
      </template>
      <template #view-form="{ containerClass, item }">
        <PatientProfile
          :container-class="containerClass"
          :patient="fromRawPerson(item.personalDetailsRaw || item)"
        />
      </template>
      <template #create-form="{ triggerDialog, containerClass }">
        <PatientProfileForm
          :container-class="containerClass"
          @submit="onCreate({ triggerDialog }, $event)"
        />
      </template>
      <template #edit-form="{ triggerDialog, item, containerClass }">
        <PatientProfileForm
          :container-class="containerClass"
          :initial-value="fromRawPerson(item.personalDetailsRaw || item)"
          @submit="onUpdate({ triggerDialog }, item, $event)"
        />
      </template>
    </DataTable>
  </Page>
</template>
