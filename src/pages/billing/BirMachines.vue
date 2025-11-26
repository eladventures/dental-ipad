<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps } from '@lfh/sdk/core';
import { useBillingBirMachinesListProps as useListProps } from '@lfh/sdk/billing';
import { CreateBillingTerminalForm } from '@lfh/ui/components/billing/machines';

const props = useDataTableFromListProps(useListProps({}));
</script>

<template>
  <Page
    title="BIR Terminals"
    subtitle="Manage BIR-accredited point-of-sale terminals"
    description="Complete management system for BIR-compliant POS devices - configure tax-compliant point-of-sale machines, track machine usage statistics, manage machine registration details, maintain regulatory compliance records, ensure proper receipt generation, and administer all aspects of government-accredited payment terminals"
  >
    <DataTable
      v-bind="props"
      create-action
      delete-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #create-form="{ submit }">
        <CreateBillingTerminalForm @submit="submit" />
      </template>
    </DataTable>
  </Page>
</template>
