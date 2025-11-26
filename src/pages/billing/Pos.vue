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
      tags: ['pos'],
      createdBy: filter.value.createdBy?.id || undefined,
    })),
  }),
);
props.fieldConfig.items.properties.organization.itemFilter = false;
props.fieldConfig.items.properties.organization.itemFilter = false;
props.fieldConfig.items.properties.finalizedAt.itemFilter = false;
props.fieldConfig.items.properties.transactionNo.label = 'Transaction No.';
props.fieldConfig.items.properties.transactionNo.itemSearch = true;
props.visibleColumns = ['createdAt', 'cashier', 'status', 'customer', 'transactionNo', 'tags'];

const router = useRouter();
const onView = item => {
  router.push({
    name: 'billing-pos-transaction-workspace',
    params: {
      id: item.id,
    },
  });
};
const onCreate = async () => {
  try {
    const txn = await props.onCreate({
      tags: ['pos'],
    });
    onView(txn);
  } catch (error) {
    console.error('Failed to start new transaction', error);
    toast.error(`Failed to start new transaction. ${error.message}`);
  }
};

const satatusMap: Record<string, { label: string; color: string }> = {
  draft: {
    label: 'Draft',
    color: 'bg-gray-500 hover:bg-gray-500/80',
  },
  unpaid: {
    label: 'Pending',
    color: 'bg-yellow-500 hover:bg-yellow-500/80',
  },
  paid: {
    label: 'Paid',
    color: 'bg-[#7fad33] hover:bg-[#7fad33]/80',
  },
};

const tagMap: Record<string, { label: string; color: string }> = {
  pos: {
    label: 'POS',
    color: 'bg-indigo-500 hover:bg-indigo-500/80',
  },
  quotation: {
    label: 'Quotation',
    color: 'bg-teal-500 hover:bg-teal-500/80',
  },
};

const showTags = ['pos', 'quotation'];
</script>

<template>
  <Page
    title="POS"
    subtitle="View and manage POS transactions"
    description="Complete point-of-sale transaction management system - process patient payments, record sales of services and products, generate official receipts, apply discounts or credits, track payment methods, handle refunds or adjustments, and maintain a comprehensive record of all point-of-sale operations in your healthcare facility"
  >
    <DataTable
      v-bind="props"
      view-action
      :view-action-handler="onView"
      :create-action-handler="onCreate"
      create-action
      delete-action
      create-label="New Transaction"
    >
      <template #cell-status="{ item }">
        <Badge :class="satatusMap[item.status].color">
          {{ satatusMap[item.status].label }}
        </Badge>
      </template>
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
