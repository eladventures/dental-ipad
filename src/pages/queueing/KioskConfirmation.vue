<script setup lang="ts">
import type { KioskQueueNumberProps } from '@lfh/ui/components/registration/kiosk';
import { computed, onMounted, inject, ref } from 'vue';
import { Button } from '@lfh/ui/components/ui/button';
import { KioskQueueNumber } from '@lfh/ui/components/registration/kiosk';
import { Page } from '@lfh/ui/layouts/page';
import { useActiveFacility } from '#/composables/facility';
import { toast } from '@lfh/ui/components/data/toast';
import { useRouter } from 'vue-router';

const router = useRouter();

defineProps<{ queueItemId?: string }>();

const creating = ref(false);
const success = ref(false);
const errorMessage = ref('');

const { onNextPage, queue, qItemData, queueItemEnqueue, resetQItemData } = inject(
  'queue-kiosk-workspace',
  {},
) as any;

const queueItem = ref(null);
const { data: facility } = useActiveFacility();
const kioskQueueNumberProps: KioskQueueNumberProps = computed(() => ({
  queue: queue.value,
  queueItem: queueItem.value,
  facility: facility.value,
}));

const onCreateQueueItem = async () => {
  creating.value = true;
  try {
    const data: any = {
      subject: qItemData.value?.subject,
    };
    if (!data?.subject) throw new Error('Subject is required');
    if (qItemData.value?.services?.length) {
      data.metadata ||= {};
      data.metadata.trailToCreate = qItemData.value.services;
      if (qItemData.value?.consents?.length) {
        data.metadata.consents = qItemData.value.consents;
      }
    }
    queueItem.value = await queueItemEnqueue(data);
    success.value = true;
  } catch (error: any) {
    toast.error(error.message as string);
    if (error.message.includes('Subject already in queue')) {
      errorMessage.value = 'The selected patient is already in the queue';
    } else {
      errorMessage.value = error.message as string;
    }
  } finally {
    creating.value = false;
  }
};

const onReset = () => {
  resetQItemData();
  router.push({ name: 'queueing-kiosk-welcome' });
};

const onPrint = () => {
  // Add print-specific styles
  const style = document.createElement('style');
  style.textContent = `
    @media print {
      body * {
        visibility: hidden;
      }
      #print-area, #print-area * {
        visibility: visible;
      }
      #print-area {
        position: absolute;
        left: 50%;
        top: 0;
        transform: translateX(-50%);
        width: 80mm;  /* Standard receipt width */
        padding-top: 10mm;  /* Add some padding from the top edge */
      }
    }
  `;
  document.head.appendChild(style);

  setTimeout(() => {
    window.print();
    window.addEventListener(
      'afterprint',
      () => {
        onNextPage();
      },
      { once: true },
    );
  }, 1000);
};

onMounted(async () => {
  try {
    await onCreateQueueItem();
    if (success.value) {
      onPrint();
    } else {
      toast.error('Failed to create queue item');
    }
  } catch (error) {
    console.error('Failed to create queue item', error);
    toast.error(error as string);
  }
});
</script>

<template>
  <Page :hide-back="true">
    <div v-if="success">
      <div id="print-area" class="p-2">
        <KioskQueueNumber v-bind="kioskQueueNumberProps" />
      </div>
      <div class="flex justify-center items-center">
        <Button variant="default" @click="onNextPage"> Finish </Button>
      </div>
    </div>
    <div v-else>
      <div class="flex flex-col justify-center items-center gap-4 p-6">
        <div class="text-center">
          <h2 class="text-xl font-semibold text-red-600 mb-2">Queue Registration Failed</h2>
          <p class="text-gray-700 mb-4">{{ errorMessage }}</p>
        </div>
        <p class="text-sm text-gray-500 text-center">
          If the problem persists, please ask for assistance from the front desk.
        </p>
        <Button variant="default" @click="onReset">
          Start Over
        </Button>
      </div>
    </div>
  </Page>
</template>
