<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useBillingInvoiceListProps as useList } from '@lfh/sdk/billing';
import { ref, computed } from 'vue';
import { useCurrentUser } from '@lfh/sdk/auth';
import { useRouter } from 'vue-router';
import { toast } from '@lfh/ui/components/data/toast';
import { Badge } from '@lfh/ui/components/ui/badge';

const currentUser = useCurrentUser();
const filter = ref<any>({
  cashier: currentUser.value,
});
const props = useService(
  useList({
    filter,
    includeUnfinalized: true,
    populatePersonalDetails: true,
    query: computed(() => ({
      tags: ['quotation'],
      createdBy: filter.value.createdBy?.id || undefined,
    })),
  }),
);
props.fieldConfig.items.properties.organization.itemFilter = false;
props.fieldConfig.items.properties.organization.itemFilter = false;
props.fieldConfig.items.properties.finalizedAt.itemFilter = false;
props.fieldConfig.items.properties.transactionNo.label = 'Transaction No.';
props.fieldConfig.items.properties.transactionNo.itemSearch = true;
props.fieldConfig.items.properties.status.itemFilter = false;
props.visibleColumns = ['createdAt', 'cashier', 'customer', 'transactionNo', 'tags'];

const router = useRouter();
const onView = item => {
  router.push({
    name: 'billing-quotations-transaction-workspace',
    params: {
      id: item.id,
    },
  });
};
const onCreate = async () => {
  try {
    const txn = await props.onCreate({
      tags: ['quotation'],
    });
    onView(txn);
  } catch (error) {
    console.error('Failed to start new transaction', error);
    toast.error(`Failed to start new transaction. ${error.message}`);
  }
};


const tagMap: Record<string, { label: string; color: string }> = {
  quotation: {
    label: 'Quotation',
    color: 'bg-teal-500 hover:bg-teal-500/80',
  },
};

const showTags = ['quotation'];
</script>

<template>
  <Page
    title="Quotations"
    subtitle="View and manage billing quotations"
    description="Complete quotation management system for healthcare services - create detailed cost estimates for medical procedures, track pending quotations, convert estimates to billable transactions, customize pricing packages for clients, maintain quotation history, and streamline the pre-billing process for medical services"
  >
    <DataTable
      v-bind="props"
      view-action
      :view-action-handler="onView"
      :create-action-handler="onCreate"
      create-action
      delete-action
    >
      <template #cell-tags="{ item }">
        <template v-for="tag in showTags" :key="tag">
          <Badge v-if="item.tags.includes(tag)" :class="tagMap[tag].color">
            {{ tagMap[tag].label }}
          </Badge>
        </template>
      </template>
    </DataTable>
  </Page>
</template>
