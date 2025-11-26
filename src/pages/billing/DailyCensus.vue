<script setup lang="ts">
import { computed } from 'vue';
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService, formatCurrency } from '@lfh/sdk/core';
import { useBillingInvoiceItemListProps as useList } from '@lfh/sdk/billing';
import { useRouter } from 'vue-router';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@lfh/ui/components/ui/tooltip';
import { Badge } from '@lfh/ui/components/ui/badge';

const props = useService(
  useList({
    includeSubject: true,
    includeInvoice: true,
    includePayments: true,
    includeDailyCensus: true,
    includeDiagnosis: true,
    includeAttendingDoctors: true,
    includeAttendingStaff: true,
    includePatientInsurance: true,
    includePatientCompanies: true,
    includeDisposition: true,
    includeDiagnosisText: true,
    query: {
      finalizedAt: { $exists: true },
    },
  }),
  {
    exportRemote: true,
  }
);
props.fieldConfig.items.properties.createdAt.itemExport = true;

// Patient identification rendering configuration
if (props.fieldConfig.items.properties.subject) {
  props.fieldConfig.items.properties.subject.renderConfig = {
    stringify: (subject) => {
      if (!subject) return '';
      const name = subject.name || {};
      return `${name.firstName || ''} ${name.lastName || ''}`.trim() || 'Unknown Patient';
    }
  };
}

// Financial data rendering configuration
props.fieldConfig.items.properties.paymentsBreakdown.renderConfig = {
  stringify: val => `${formatCurrency(val?.amount || 0)} (${val?.method})`,
};
props.fieldConfig.items.properties.sharesBreakdown.renderConfig = {
  stringify: val => `${formatCurrency(val?.amount || 0)} (${val?.name})`,
};

// Healthcare column formatting
props.fieldConfig.items.properties.attendingDoctors.renderConfig = {
  stringify: (doctors) => {
    if (!doctors || !Array.isArray(doctors)) return '';
    return doctors
      .map(doctor => `${doctor.name}${doctor.specialty ? ` (${doctor.specialty})` : ''}`)
      .join(', ');
  }
};

props.fieldConfig.items.properties.diagnosis.renderConfig = {
  stringify: (diagnosis) => {
    if (!diagnosis || !Array.isArray(diagnosis)) return '';
    return diagnosis
      .map(d => `${d.code || ''} - ${d.description || ''}`.trim())
      .filter(text => text !== '-')
      .join('; ');
  }
};

props.fieldConfig.items.properties.patientInsuranceCards.renderConfig = {
  stringify: (insurance) => {
    if (!insurance || !Array.isArray(insurance)) return '';
    return insurance
      .map(card => `${card.insurer || 'Unknown'}${card.memberNumber ? ` (${card.memberNumber})` : ''}`)
      .join(', ');
  }
};

props.fieldConfig.items.properties.disposition.renderConfig = {
  stringify: (disposition) => {
    if (!disposition) return '';
    return disposition.status || disposition.toString();
  }
};

props.fieldConfig.items.properties.patientCompanies.renderConfig = {
  stringify: (companies) => {
    if (!companies || !Array.isArray(companies)) return '';
    return companies
      .map(company => company.name || company.toString())
      .join(', ');
  }
};

props.fieldConfig.items.properties.attendingStaff.renderConfig = {
  stringify: (staff) => {
    if (!staff || !Array.isArray(staff)) return '';
    return staff
      .map(member => `${member.name}${member.role ? ` (${member.role})` : ''}`)
      .join(', ');
  }
};

props.fieldConfig.items.properties.diagnosisText.renderConfig = {
  stringify: (text) => {
    if (!text) return '';
    const maxLength = 100;
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  }
};

const router = useRouter();

props.actions.push({
  name: 'viewInvoice',
  scope: 'item',
  handler: item => {
    if (!item?.invoice) return;
    router.push({
      name: 'billing-transaction-workspace',
      params: { id: item.invoice },
    });
  },
});

// Helper functions for formatting
const formatDateTime = (dateString?: string) => {
  if (!dateString) return 'Unknown';
  try {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).replace(',', '');
  } catch {
    return 'Invalid date';
  }
};

const formatName = (name: { firstName?: string, lastName?: string }) => {
  if (name?.firstName && name?.lastName) {
    return name.firstName + ' ' + name.lastName;
  }
  if (name?.firstName) {
    return name.firstName;
  }
  if (name?.lastName) {
    return name.lastName;
  }
  return 'Unknown';
};

// Function to determine row class based on item status
const getRowClass = (item: any) => {
  if (item.voidedAt) {
    return 'bg-destructive/20 hover:bg-destructive/30';
  }
  if (item.returnedAt) {
    return 'bg-orange-50 hover:bg-orange-100';
  }
  return '';
};

// Computed headers classes - conditionally include subject if available
const headersClasses = computed(() => {
  const baseHeaders = {
    invoiceTransactionNo: 'min-w-[250px]',

    // Group 1: Patient Identification (leftmost for HIPAA audit trails)
    createdAt: 'min-w-[150px]',
    
    // Group 2: Clinical Information (logical flow for healthcare staff)
    attendingDoctors: 'min-w-[200px]',
    diagnosis: 'min-w-[250px]',
    diagnosisText: 'min-w-[200px]',
    disposition: 'min-w-[120px]',
    attendingStaff: 'min-w-[180px]',
    
    // Group 3: Insurance Information
    patientInsuranceCards: 'min-w-[180px]',
    patientCompanies: 'min-w-[150px]',
    
    // Group 4: Financial Information (rightmost for billing workflow)
    paymentsBreakdown: 'min-w-[180px]',
    sharesBreakdown: 'min-w-[180px]',
  };

  // Add subject field if it exists in the field configuration
  if (props.fieldConfig.items.properties.subject) {
    baseHeaders.subject = 'min-w-[180px]';
  }

  return baseHeaders;
});
</script>

<template>
  <Page
    title="Daily Census"
    subtitle="Daily Census displays a summary of all transactions for the day."
  >
    <DataTable
      v-bind="props"
      export-action
      scrollable-table
      :loading="props.loading"
      :headers-classes="headersClasses"
      :row-class="getRowClass"
    >
      <template #cell-invoiceTransactionNo="{ item }">
        <div class="flex flex-col gap-1">
          <span>{{ item.invoiceTransactionNo }}</span>
          <!-- Voided/Returned status badges -->
          <div v-if="item.voidedAt || item.returnedAt" class="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip v-if="item.voidedAt">
                <TooltipTrigger as-child>
                  <Badge variant="destructive" class="text-xs cursor-help">
                    Voided • {{ formatDateTime(item.voidedAt) }}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent class="max-w-sm">
                  <div class="space-y-1">
                    <div><strong>Voided by:</strong> {{ formatName(item.voidedBy) || 'Unknown' }}</div>
                    <div v-if="item.voidReason"><strong>Reason:</strong> {{ item.voidReason }}</div>
                  </div>
                </TooltipContent>
              </Tooltip>
              
              <Tooltip v-else-if="item.returnedAt">
                <TooltipTrigger as-child>
                  <Badge variant="warning" class="text-xs cursor-help bg-orange-100 text-orange-800 hover:bg-orange-200">
                    Returned • {{ formatDateTime(item.returnedAt) }}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent class="max-w-sm">
                  <div class="space-y-1">
                    <div><strong>Returned by:</strong> {{ formatName(item.returnedBy) || 'Unknown' }}</div>
                    <div v-if="item.returnReason"><strong>Reason:</strong> {{ item.returnReason }}</div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </template>
    </DataTable>
  </Page>
</template>
