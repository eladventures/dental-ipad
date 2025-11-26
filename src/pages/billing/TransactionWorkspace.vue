<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import BillingTransactionWorkspace from '@lfh/ui/components/billing/invoices/BillingTransactionWorkspace.vue';
import { nextTick, ref, toRef, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { InvoicePreview } from '#/components/billing/print/invoice';
import { NonOfficialReceiptPreview } from '#/components/billing/print/non-official-receipt';
import { OfficialReceiptPreview } from '#/components/billing/print/official-receipt';
import { useInvoiceWorkspace } from '#/composables/billing';
import { useEncounter } from '#/composables/emr';
import { toast } from '#/components/data/toast';
import { usePrint } from '#/components/print/composables/use-print';
import { useQueue, useQueueItem } from '#/composables/queueing';
import { useActiveOrganization } from '@lfh/sdk/organizations';

const props = defineProps<{
  transactionId: string;
}>();

const router = useRouter();
const { invoice, accreditation, terminal, paymentMethods, onFinalizeInvoice, onVoidItems, onReturnItems, ...workspaceProps } =
  useInvoiceWorkspace(toRef(props, 'transactionId'));

const { data: encounter, handleEnd: handleEncounterEnd } = useEncounter(
  toRef(props, 'transactionId'),
);

onMounted(() => {
  console.warn('invoice', invoice.value);
});

// override finalize
workspaceProps.onFinalizeInvoice = async () =>
  onFinalizeInvoice()
    .then(async () => {
      // finalize encounter
      await handleEncounterEnd({ force: true });
      
    })
    .then(item => onPrint(item));

const bottomActions = computed(() =>
  [
    invoice.value?.statusTransitions?.finalizedAt &&
      encounter.value &&
      !encounter.value.finishedAt && {
        name: 'finish',
        label: 'Finish Encounter',
        icon: 'check',
        handler: async () => {
          try {
            await handleEncounterEnd({ force: true });
            toast.success('Encounter finished');
            router.push({ name: 'billing-active-transactions' });
          } catch (error) {
            console.error('Failed to finish encounter', error);
            toast.error(`Failed to finish encounter. ${error.message}`);
          }
        },
      },
  ].filter(Boolean),
);

// printing
const printInvoiceVariant = ref('default');

// Custom header props
const printHeaderTemplate = computed(() => {
  return invoice.value?.organization?.printHeaderTemplate || undefined;
});

const isLeftAligned = computed(() => {
  return invoice.value?.organization?.isLeftAligned || false;
});

const onPrint = async (invoice?: any, opts?: { variant?: string; redirect?: string }) => {
  printInvoiceVariant.value = opts?.variant || 'default';
  await nextTick();
  const { print } = usePrint('print-invoice-area');
  await print();
  if (opts?.redirect) {
    router.push(opts.redirect);
  }
};

const handleVoidItems = (data: { items: any[]; reason: string }) => {
  const payload = {
    invoice: invoice.value.id,
    items: data.items.map(item => item.id),
    reason: data.reason,
  }
  onVoidItems(payload);
};

const handleReturnItems = (data: { items: any[]; reason: string, amountOtherIncome: number }) => {
  const payload = {
    invoice: invoice.value.id,
    items: data.items.map(item => item.id),
    reason: data.reason,
    amountOtherIncome: data.amountOtherIncome,
  }
  onReturnItems(payload);
};
</script>

<template>
  <Teleport to="body">
    <div v-if="invoice" id="print-invoice-area" class="hidden">
      <NonOfficialReceiptPreview
        v-if="printInvoiceVariant === 'non-official-receipt'"
        :invoice="invoice"
        :facility="invoice.organization"
        :print-header-template="printHeaderTemplate"
        :is-left-aligned="isLeftAligned"
        variant="print"
      />
      <OfficialReceiptPreview
        v-else-if="printInvoiceVariant === 'official-receipt' && accreditation && terminal"
        :invoice="invoice"
        :facility="invoice.organization"
        :accreditation="accreditation"
        :terminal="terminal"
        :print-header-template="printHeaderTemplate"
        :is-left-aligned="isLeftAligned"
        variant="print"
      />
      <InvoicePreview
        v-else
        :invoice="invoice"
        :facility="invoice.organization"
        :print-header-template="printHeaderTemplate"
        :is-left-aligned="isLeftAligned"
        variant="print"
      />
    </div>
  </Teleport>

  <Page class="p-0 gap-0">
    <template v-if="!invoice">
      <div class="flex flex-col items-center justify-center min-h-[400px] text-gray-500">
        <i class="fas fa-file-invoice text-6xl mb-4" />
        <p class="text-lg">No invoice yet</p>
      </div>
    </template>
    <BillingTransactionWorkspace
      v-else
      v-bind="workspaceProps"
      :invoice="invoice"
      :payment-methods="paymentMethods"
      :accreditation="accreditation"
      :terminal="terminal"
      :bottom-actions="bottomActions"
      @print="onPrint"
      @void="handleVoidItems"
      @return="handleReturnItems"
    />
  </Page>
</template>
