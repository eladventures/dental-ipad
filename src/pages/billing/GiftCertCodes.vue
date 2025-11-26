<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { DataTable } from '@lfh/ui/components/data/data-table';
import { useDataTableFromListProps as useService } from '@lfh/sdk/core';
import { useOrganizationActionCodeListProps as useList } from '@lfh/sdk/actioncodes';
import { computed, nextTick, toRef } from 'vue';
import { Plus, Printer } from 'lucide-vue-next';
import { prompt } from '@lfh/ui/components/data/alert';
import { toast } from '@lfh/ui/components/data/toast';
import { GcQrPrint } from '@lfh/ui/components/billing/gift-certificate';
import { get } from '@vueuse/core';
import { usePromo } from '#/composables/actioncodes';

const rootprops = defineProps<{
  template: string;
}>();
const { data: promo } = usePromo(toRef(rootprops, 'template'));

const props = useService(
  useList({
    includeStatus: true,
    query: computed(() => ({
      template: rootprops.template,
    })),
  }),
);
const itemCodes = computed(() => get(props.items).map(i => i.code));
props.fieldConfig.items.properties.type.itemFilter = false;
props.actions.push({
  name: 'generate',
  priority: 'primary',
  icon: Plus,
  scope: 'all',
  handler: async () => {
    const num = await prompt({
      title: 'Generate codes for the template',
      message: 'Enter the number of codes to generate',
      fieldConfig: {
        type: 'number',
        input: {
          min: 1,
        },
      },
    });
    if (typeof num !== 'number') return;
    if (Number.isNaN(num)) return;
    if (num < 1) return;
    try {
      await props.ds.generateCodes({ code: rootprops.template }, num);
      await props.ds.invalidateCache();
      toast.success(`Successfully generated ${num} codes`);
    } catch (error) {
      console.error('Failed to generate codes', error);
      toast.error(`Failed to generate codes. ${error.message}`);
    }
  },
});
props.actions.push({
  name: 'print',
  priority: 'secondary',
  icon: Printer,
  scope: 'all',
  handler: async () => {
    await nextTick();
    const style = document.createElement('style');
    style.textContent = `
      @media print {
        body * {
          visibility: hidden;
        }
        #print-codes-area, #print-codes-area * {
          visibility: visible;
        }
        #print-codes-area {
          display: block;
          position: absolute;
          top: 0;
          margin-top: 0;  /* Add some padding from the top edge */
          padding-top: 0;  /* Add some padding from the top edge */
        }
      }
    `;
    const appended = document.head.appendChild(style);
    setTimeout(async () => {
      await window.print();
      appended.remove();
    }, 1000);
  },
});
</script>

<template>
  <div id="print-codes-area" class="hidden">
    <GcQrPrint :codes="itemCodes" />
  </div>
  <Page
    :title="`Gift Certificates - ${promo?.name || 'Unnamed'}`"
    subtitle="Manage gift certificates"
    description="Complete gift certificate management system - create and track gift vouchers, configure denomination values, process redemptions, monitor certificate expiration dates, generate gift certificate codes, manage promotional certificate campaigns, and maintain comprehensive records of all gift certificate transactions"
  >
    <DataTable
      v-bind="props"
      :headers-classes="{
        createdAt: 'min-w-[150px]',
      }"
    />
  </Page>
</template>
