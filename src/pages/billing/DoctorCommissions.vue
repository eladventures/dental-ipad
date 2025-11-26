<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useProviderCommissionListProps as useList } from '@lfh/sdk/billing';
import { confirm } from '@lfh/ui/components/data/alert';
import { toast } from '@lfh/ui/components/data/toast';
import { ref, computed } from 'vue';

const props = useService(
  useList({
    includeSubject: true,
  }),
  {
    exportRemote: true,
  }
);
props.fieldConfig.items.properties.customer.itemExport = true;
props.fieldConfig.items.properties.commissionedProviderRole.itemFilter = false;
props.visibleColumns = [
  'finalizedAt',
  'customer',
  'commissionedProvider',
  'commissionDisbursements',
  'name',
  'sharesBreakdown',
];

const selected = ref([]);
props.actions = computed(() =>
  [
    selected.value?.length && {
      name: 'markAsPaid',
      priority: 'primary',
      scope: 'all',
      handler: async () => {
        const confirmed = await confirm(`Mark items as paid?`);
        if (!confirmed) return;
        try {
          // Check if there are any items with commission balance before proceeding
          const itemsWithCommissions = selected.value.filter(item => {
            const hasCommissions = item.commissionedProvider?.some(provider => 
              provider?.commissionBalance > 0
            );
            return hasCommissions;
          });

          if (!itemsWithCommissions.length) {
            toast.warning('No items with outstanding commission balance to mark as paid');
            return;
          }

          await props.ds.disburse(selected.value);
          await props.ds.invalidateCache();
          toast.success('Items marked as paid');
          
          // Clear selection and refresh data to reflect changes
          selected.value = [];
          await props.ds.invalidateCache();
        } catch (error) {
          console.error('Failed to mark items as paid', error);
          
          // Provide more specific error messages
          if (error.message?.includes('No commission to disburse')) {
            toast.warning('Selected items have no outstanding commission balance to disburse');
          } else {
            toast.error(`Failed to mark items as paid. ${error.message}`);
          }
        }
      },
    },
  ].filter(Boolean),
);
</script>

<template>
  <Page
    title="Doctor Billings"
    subtitle="View and manage Doctor's commissions"
    description="Comprehensive tool for overseeing healthcare provider compensation - track physician revenue shares, calculate commission percentages based on services rendered, process payouts, maintain payment history records, and ensure accurate and timely compensation for medical professionals"
  >
    <DataTable
      v-bind="props"
      v-model:selected="selected"
      export-action
      selectable
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
