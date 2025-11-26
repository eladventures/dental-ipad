<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useBillingPaymentMethodListProps, useBillingExpenseListProps, useBillingInvoiceListProps as useList  } from '@lfh/sdk/billing';
import { Printer, Eye } from 'lucide-vue-next';
import { TotalSalesSummaryReport } from '@lfh/ui/components/billing/total-sales-summary-report';
import { useActiveFacility } from '#/composables/facility';
import { Dialog, DialogContent } from '@lfh/ui/components/ui/dialog';
import { ref, nextTick, computed } from 'vue';
import { usePrint } from '@lfh/ui/components/print/composables/use-print';
import { startOfDay, endOfDay } from 'date-fns';

const props = useService(
  useList({
    populatePersonalDetails: true,
    query: computed(() => {
      // Default to today's transactions
      const today = new Date();
      const dayStart = startOfDay(today);
      const dayEnd = endOfDay(today);
      
      return {
        finalizedAt: {
          $gte: dayStart.getTime(),
          $lte: dayEnd.getTime(),
        },
      };
    }),
  }),
  {
    exportRemote: true,
  }
);

const paymentMethodsProps = useService(useBillingPaymentMethodListProps(), {
  select: item => ({
    ...item,
    label: item.name,
  }),
});

const expensesProps = useService(useBillingExpenseListProps({
  query: computed(() => {
    // Access the actual query from DataTable state
    const query = props.ds?.query || {};
    
    // Match the date range from invoices
    if (query.finalizedAt) {
      return {
        expensedAt: query.finalizedAt
      };
    } else if (query.createdAt) {
      return {
        expensedAt: query.createdAt
      };
    }
    
    // Default to today using date-fns
    const today = new Date();
    const dayStart = startOfDay(today);
    const dayEnd = endOfDay(today);
    
    return {
      expensedAt: {
        $gte: dayStart.getTime(),
        $lte: dayEnd.getTime(),
      },
    };
  }),
}));

// Transform transactions to fix payment structure
const transformedTransactions = computed(() => {
  return (props.items || []).map(transaction => ({
    ...transaction,
    payments: (transaction.payments || []).map(payment => ({
      method: { code: payment.code },
      amount: payment.amount
    })),
    voids: (transaction.voids || []).map(payment => ({
      method: { code: payment.code },
      amount: payment.amount
    }))
  }));
});

// Get the date range label for display
const dateRangeLabel = computed(() => {
  // Access the actual query from DataTable state
  const query = props.ds?.query || {};
  
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };
  
  // Check for date range filters
  if (query.finalizedAt?.$gte || query.createdAt?.$gte) {
    const dateField = query.finalizedAt ? 'finalizedAt' : 'createdAt';
    const fromDate = query[dateField].$gte;
    const toDate = query[dateField].$lte || query[dateField].$lt;
    
    if (fromDate && toDate) {
      // Check if it's the same day
      const fromDateObj = new Date(fromDate);
      const toDateObj = new Date(toDate);
      
      // If both dates are on the same day, just show single date
      if (fromDateObj.toDateString() === new Date(toDateObj.getTime() - 1).toDateString()) {
        return formatDate(fromDate);
      }
      
      // Otherwise show range
      return `${formatDate(fromDate)} - ${formatDate(toDate)}`;
    } else if (fromDate) {
      // Check if it's today
      const fromDateObj = new Date(fromDate);
      const today = new Date();
      
      if (fromDateObj.toDateString() === today.toDateString()) {
        return formatDate(fromDate); // Just show the date without "From"
      }
      
      return `From ${formatDate(fromDate)}`;
    }
  }
  
  // Default to today
  return formatDate(new Date());
});

const reportDialog = ref(false);
props.actions.push({
  name: 'preview',
  priority: 'secondary',
  icon: Eye,
  scope: 'all',
  handler: () => {
    reportDialog.value = true;
  },
});
props.actions.push({
  name: 'print',
  priority: 'secondary',
  icon: Printer,
  scope: 'all',
  handler: async () => {
    await nextTick();
    const elid = `total-sales-report-preview`;
    const { print } = usePrint(elid);
    await print();
  },
});

const { data: activeFacility } = useActiveFacility();
</script>

<template>
  <Teleport to="body">
    <div id="total-sales-report-preview" class="hidden">
      <TotalSalesSummaryReport
        :date="dateRangeLabel"
        :payment-methods="paymentMethodsProps.items.map(paymentMethodsProps.select)"
        :facility="activeFacility"
        :transactions="transformedTransactions"
        :expenses="expensesProps.items"
      />
    </div>
  </Teleport>

  <Dialog v-model:open="reportDialog">
    <DialogContent class="p-0 shadow-lg max-w-4xl max-h-[90vh] overflow-y-auto">
      <TotalSalesSummaryReport
        :date="dateRangeLabel"
        :payment-methods="paymentMethodsProps.items.map(paymentMethodsProps.select)"
        :facility="activeFacility"
        :transactions="transformedTransactions"
        :expenses="expensesProps.items"
      />
    </DialogContent>
  </Dialog>

  <Page
    title="Total Sales"
    subtitle="View total sales for the day"
    description="Comprehensive sales monitoring and reporting system - track all daily transaction revenues, analyze sales by payment method, view sales by service category or product, generate totals for specific time periods, export sales data for accounting purposes, and keep a detailed record of all financial activities in your facility"
  >
    <DataTable
      v-bind="props"
      export-action
      :visible-columns="[
        'finalizedAt',
        'createdAt',
        'transactionNo',
        'customer',
        'paid',
        'totalItems',
      ]"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
