<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, formatPersonName  } from '@lfh/sdk/core';
import { useEmrEncounterListProps as useList } from '@lfh/sdk/emr';
import { useRouter } from 'vue-router';
import { Eye, Copy } from 'lucide-vue-next';
import { toast } from '@lfh/ui/components/data/toast';
import { usePatientCentric } from '#/composables/pxcentric';
import { BillingInvoiceStatusBadge } from '@lfh/ui/components/billing/billing-invoice-status';

const props = useService(
  useList({
    includeBilling: true,
    includeQueueing: true,
    query: {
      type: 'outpatient',
      $active: true,
    },
  }),
);
props.fieldConfig.items.properties.status.itemFilter = false;
props.fieldConfig.items.properties.providers.renderConfig = {
  stringify: val => formatPersonName(val?.name),
};
props.fieldConfig.items.properties.id = { type: 'text' };
props.visibleColumns.unshift('id');
props.visibleColumns = props.visibleColumns.filter(
  col => !['finishedAt', 'status', 'examType', 'forWrapUp'].includes(col),
);

const router = useRouter();
const onEdit = item => {
  router.push({
    name: 'billing-transaction-workspace',
    params: { id: item.id },
  });
};

const { onSelectPatient } = usePatientCentric();
props.actions.push(
  ...[
    {
      name: 'viewPatient',
      scope: 'item',
      icon: Eye,
      handler: item => {
        if (!item?.patient?.id) return;
        onSelectPatient(item.patient);
      },
    },
    {
      name: 'copyId',
      label: 'Copy Id',
      scope: 'item',
      icon: Copy,
      handler: item => {
        if (!item?.id) return;
        // ensure permission
        if (!navigator.clipboard) {
          toast.error('Clipboard not supported');
          return;
        }
        navigator.clipboard.writeText(item.id);
        toast.success('Copied id');
      },
    },
  ],
);
</script>

<template>
  <Page
    title="Active Transactions"
    subtitle="View active transactions that have not been finalized"
    description="Real-time transaction monitoring system - track ongoing financial activities, manage in-progress sales, monitor pending payments, review transaction details before finalization, identify stalled processes, and ensure all active financial operations are properly completed or voided when necessary"
  >
    <DataTable
      v-bind="props"
      action-on-item-click="edit"
      delete-action
      edit-action
      :edit-action-handler="onEdit"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    >
      <template #cell-invoiceStatus="{ item }">
        <BillingInvoiceStatusBadge :status="item.invoiceStatus.status" />
      </template>
    </DataTable>
  </Page>
</template>
