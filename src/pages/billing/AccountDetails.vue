<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { usePatient } from '#/composables/emr';
import { toRef, computed } from 'vue';
import { PatientAccountLayout } from '@lfh/ui/components/billing/reports/patient-account/patient-account-layout';
import { usePatientCentric } from '#/composables/pxcentric';
import { useInvoices, useCustomer, useCreditAccount, fromRawInvoice } from '#/composables/billing';
import { useRouter } from 'vue-router';
import { useBillingInvoiceListProps as useList } from '@lfh/sdk/billing';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';

const props = defineProps<{
  accountId: string;
}>();
const { data: patient, loading: patientLoading, generateQrCode } = usePatient(toRef(props, 'accountId'));
const { onSelectPatient } = usePatientCentric();
const patientCardProps = {
  onOpenRecordSummary: () => {
    if (patient.value) {
      onSelectPatient(patient.value);
    }
  },
  onOpenQrCode: () => {
    if (patient.value) {
      generateQrCode(patient.value);
    }
  },
};

// Use both approaches for different purposes
const { data: invoicesPaginated } = useInvoices(
  computed(() => ({
    subject: patient.value?.id,
  })),
  {
    enabled: q => !!q.subject,
  },
);

// Enhanced table props with raw data support for advanced filtering
const invoicesTableProps = useService({
  ...useList({
    includeRaw: true,
    query: computed(() => ({
      subject: patient.value?.id,
    })),
  }),
  shouldQueryReturnEmptyList: q => !q.subject,
});
const invoicesRawOrig = toRef(invoicesTableProps, 'items');
const invoices = computed(() => invoicesRawOrig.value?.map(i => fromRawInvoice(i.raw || i)));

// Fetch customer profile and credit account
const { data: customerProfile } = useCustomer(
  computed(() => ({
    identifier: patient.value?.id,
  })),
  { enabled: q => !!q.identifier },
);

const { data: customerCreditAccount } = useCreditAccount(
  computed(() => ({
    customer: customerProfile.value?.id,
  })),
  { enabled: q => !!q.customer },
);

const router = useRouter();
const onGoToInvoice = (invoice: any) => {
  if (!invoice?.id) return;
  router.push({
    name: 'billing-transaction-workspace',
    params: { id: invoice.id },
  });
};

// Calculate account summary data
const accountSummary = computed(() => {
  // Return default values if patient is not loaded
  if (!patient.value) {
    return {
      remainingCredits: 0,
      remainingBalance: 0,
      totalPaid: 0,
      totalAdvances: 0,
      totalTransactions: 0,
    };
  }
  
  const invoices = invoicesPaginated.value?.data || [];
  
  // Calculate totals from invoices
  const totalPaid = invoices.reduce((sum, invoice) => sum + (invoice?.summary?.amountPaid || 0), 0);
  const remainingBalance = invoices.reduce((sum, invoice) => sum + (invoice?.summary?.amountRemaining || 0), 0);
  const totalTransactions = invoices.length;
  
  // Get credit balance from credit account
  const remainingCredits = customerCreditAccount.value?.balance || 0;
  
  // TODO: totalAdvances needs to be calculated from advance payment records
  const totalAdvances = 0; // This should come from advance payment records
  
  return {
    remainingCredits,
    remainingBalance,
    totalPaid,
    totalAdvances,
    totalTransactions,
  };
});
</script>

<template>
  <Page
    title="Patient Account"
    subtitle="View and manage patient account details"
    description="Comprehensive financial account management tool - view complete patient financial history, manage payment details, track account balances, update billing information, manage insurance relationships, process account adjustments, and maintain detailed records of all financial interactions for individual patient accounts"
    class="p-4"
  >
    <template v-if="patientLoading">
      <div class="flex items-center justify-center h-64">
        <div class="text-center">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p class="text-muted-foreground">Loading patient data...</p>
        </div>
      </div>
    </template>
    
    <template v-else-if="patient">
      <PatientAccountLayout
        :patient="patient"
        :patient-card-props="patientCardProps"
        :transactions="invoices"
        :transactions-table-props="invoicesTableProps"
        :remaining-credits="accountSummary.remainingCredits"
        :remaining-balance="accountSummary.remainingBalance"
        :total-paid="accountSummary.totalPaid"
        :total-advances="accountSummary.totalAdvances"
        :total-transactions="accountSummary.totalTransactions"
        @go-to-invoice="onGoToInvoice"
      />
    </template>
    
    <template v-else>
      <div class="flex items-center justify-center h-64">
        <div class="text-center">
          <div class="text-4xl mb-4">🔍</div>
          <h3 class="text-lg font-semibold mb-2">Patient Not Found</h3>
          <p class="text-muted-foreground">The requested patient account could not be found.</p>
        </div>
      </div>
    </template>
  </Page>
</template>
