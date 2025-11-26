<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTableCrud as DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps, formatCurrency } from '@lfh/sdk/core';
import { useBillingCreditTransactionListProps as useListProps, CREDIT_TRANSACTION_TYPES_MAP  } from '@lfh/sdk/billing';
import { toRef, computed } from 'vue';
import { usePatient, usePatients, useArchivePatient, useMergePatient  } from '#/composables/emr';
import { toFieldConfigOptions } from '#/composables/utils';
import {
  useHmos,
  useGovernments,
  usePartnerCompanies,
  useInsurances,
} from '#/composables/organizations';
import { PatientCard } from '@lfh/ui/components/emr/patient/patient-card';
import { toast } from '@lfh/ui/components/data/toast';
import { usePatientCentric } from '#/composables/pxcentric';
import { useCustomer, useCreditAccount } from '#/composables/billing';
import { Card, CardContent } from '@lfh/ui/components/ui/card';
import { Button } from '@lfh/ui/components/ui/button';
import { prompt } from '@lfh/ui/components/data/alert';
import { useAuthConfirmation } from '#/composables/auth';
import { useActiveFacility } from '#/composables/facility';
import { Badge } from '@lfh/ui/components/ui/badge';

const props = defineProps<{
  identifierId: string;
}>();

// patient
const identifier = toRef(props, 'identifierId');
const { data: patient, generateQrCode, addAccount } = usePatient(identifier);

const { onSelectPatient } = usePatientCentric();
const archiveFn = useArchivePatient();
const mergeFn = useMergePatient();
const pxoptions = toFieldConfigOptions(usePatients());

// Extract handleUpdate from usePatients
const { handleUpdate } = usePatients({}, { enabled: () => false });

// Get organization options for edit form
const insurances = toFieldConfigOptions(useInsurances());
const governments = toFieldConfigOptions(useGovernments());
const hmos = toFieldConfigOptions(useHmos());
const companies = toFieldConfigOptions(usePartnerCompanies());
const patientCardProps = {
  onAddAccount: creds => addAccount(creds).then(() => toast.success('Account added')),
  onOpenQrCode: () => generateQrCode(patient.value),
  onOpenRecordSummary: () => onSelectPatient(patient.value),
  onArchive: async () => {
    try {
      await archiveFn(patient.value);
      toast.success('Patient archived');
      await router.push({ name: 'emr-patients' });
    } catch (error) {
      console.error(error);
      toast.error(`Failed to archive patient. ${error.message}`);
    }
  },
  patients: pxoptions,
  onMerge: async (conf: any) => {
    try {
      await mergeFn(patient.value, conf);
      toast.success('Merged patients');
    } catch (error) {
      console.error('Failed to merge patients', error);
      toast.error(`Failed to merge patients. ${error.message}`);
    }
  },
  onEdit: async (patient: any, data: any) => {
    try {
      await handleUpdate(patient, data);
      toast.success('Patient updated successfully');
    } catch (error) {
      console.error('Failed to update patient', error);
      toast.error(`Failed to update patient. ${error.message}`);
    }
  },
  insurances,
  governments,
  hmos,
  companies,
};

// credit account
const { data: customerProfile, handleRefetch: handleRefetchCustomerProfile } = useCustomer(
  computed(() => ({
    identifier: patient.value?.id,
  })),
  { enabled: q => !!q.identifier },
);
const {
  data: customerCreditAccount,
  handleCreate: handleCreateCreditAccount,
  handleTransaction,
} = useCreditAccount(
  computed(() => ({
    customer: customerProfile.value?.id,
  })),
  { enabled: q => !!q.customer },
);

// transactions
const txnProps = useDataTableFromListProps(
  useListProps({
    populatePersonalDetails: true,
    query: computed(() => ({
      account: customerCreditAccount.value?.id,
    })),
  }),
);

// balance
const balance = computed(() => customerCreditAccount.value?.balance || 0);
const balanceFormatted = computed(() => formatCurrency(balance.value));

const { data: activeOrganization } = useActiveFacility();
const onTransaction = async data => {
  if (!customerCreditAccount.value?.id) {
    const account = await handleCreateCreditAccount({
      customer: customerProfile.value?.id || {
        identifier: patient.value.id,
        'owner.organization': activeOrganization.value.id,
      },
      currency: data.currency || 'php',
    });
    data = {
      ...data,
      account: account.id,
      currency: data.currency || account.currency,
    };
    if (data.source) data.source = { ...data.source, ref: account.id };
    await handleRefetchCustomerProfile();
  }
  data = { ...data };
  data.currency ||= 'php';
  await handleTransaction(data);
  txnProps.onRefetch();
};

const { confirm: confirmAuth } = useAuthConfirmation();
const onAdjustBalance = async () => {
  const resp = await prompt({
    title: 'Adjust balance',
    message: 'Enter the new amount',
    fieldConfig: {
      type: 'object',
      properties: {
        amount: {
          input: {
            component: 'input',
            validate: 'required',
            props: {
              type: 'number',
              min: 1,
              step: 0.01,
            },
          },
        },
        reason: {
          type: 'text',
          input: {
            component: 'textarea',
            validate: 'required',
          },
        },
      },
    },
  });
  if (!resp?.amount || !resp?.reason) return;
  const confirmed = await confirmAuth();
  if (!confirmed) return;
  try {
    await onTransaction({
      amount: +resp.amount - balance.value,
      reason: resp.reason,
      account: customerCreditAccount.value?.id,
      type: 'credit',
    });
    toast.success('Successfully processed transaction');
  } catch (error) {
    console.error(`Failed to adjust balance.`, error);
    toast.error(`Failed to adjust balance. ${error.message}`);
  }
};

const onTopupBalance = async () => {
  const amount = await prompt({
    title: 'Topup balance',
    message: 'Enter the amount to topup',
    fieldConfig: {
      label: 'Amount',
      input: {
        component: 'input',
        validate: 'required',
        props: {
          type: 'number',
          min: 1,
          step: 0.01,
        },
      },
    },
  });
  if (!amount) return;
  const confirmed = await confirmAuth();
  if (!confirmed) return;
  try {
    await onTransaction({
      amount,
      account: customerCreditAccount.value?.id,
      type: 'credit',
    });
    toast.success('Successfully processed transaction');
  } catch (error) {
    console.error(`Failed to topup.`, error);
    toast.error(`Failed to topup. ${error.message}`);
  }
};
</script>

<template>
  <Page
    title="Credits"
    subtitle="View and manage credit transactions and balances"
    description="Complete credit management system for tracking financial adjustments - monitor patient credit balances, process credit notes, manage refunds, track payment applications against credits, maintain detailed transaction history, and ensure accurate financial records for accounting purposes"
  >
    <PatientCard
      class="border-solid rounded"
      :patient="patient"
      archive-action
      merge-action
      v-bind="patientCardProps"
      expanded
      add-account-action
      edit-action
      @edit="patientCardProps.onEdit"
    />

    <Card>
      <CardContent class="p-6">
        <div class="flex justify-between">
          <div class="grid gap-2">
            <p class="text-sm text-muted-foreground">Credit Balance</p>
            <h3 class="text-2xl font-semibold">
              {{ balanceFormatted }}
            </h3>
          </div>

          <div class="flex gap-2">
            <Button size="lg" variant="outline" class="space-x-2" @click="onAdjustBalance">
              Edit
            </Button>
            <Button size="lg" class="space-x-2" @click="onTopupBalance"> Topup </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <DataTable 
      v-bind="txnProps" 
      export-action 
      refresh-action
      :headers-classes="{
        createdAt: 'min-w-[150px]',
        branch: 'min-w-[200px]',
      }"
    >
      <template #cell-type="{ item }">
        <Badge :class="CREDIT_TRANSACTION_TYPES_MAP[item.type].class">{{ CREDIT_TRANSACTION_TYPES_MAP[item.type].label }}</Badge>
      </template>
      <template #cell-amount="{ item }">
        <span v-if="item.type === 'credit'">{{ formatCurrency(item.amount) }}</span>
        <span v-if="item.type === 'debit'">({{ formatCurrency(item.amount) }})</span>
      </template>
    </DataTable>
  </Page>
</template>
