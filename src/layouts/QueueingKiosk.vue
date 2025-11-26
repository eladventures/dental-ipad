<script setup lang="ts">
import { Blank } from '@lfh/ui/layouts/blank';
import { Label } from '@lfh/ui/components/ui/label';
import { Button } from '@lfh/ui/components/ui/button';
import { useQueue } from '#/composables/queueing';
import { toRef, provide, computed, readonly } from 'vue';
import { RouterView, useRouter, useRoute } from 'vue-router';
import { useNow, useStorage, StorageSerializers } from '@vueuse/core';
import { formatDate } from '@lfh/ui/utils';
import { useKioskMarquee } from '#/composables/registration';
import { KioskAnnouncementBanner } from '@lfh/ui/components/registration/kiosk';

const props = defineProps<{
  queueId?: string;
}>();

// global state
const qItemData = useStorage<Record<string, any>>('kiosk-queue-item', null, undefined, {
  serializer: StorageSerializers.object,
});
const resetQItemData = () => {
  qItemData.value = null;
};
const setQItemDataField = (key: string, value: any) => {
  qItemData.value = { ...qItemData.value, [key]: value };
};

// navigation
const pages = [
  {
    name: 'Welcome',
    route: { name: 'queueing-kiosk-welcome' },
  },
  {
    name: 'Privacy Policy',
    route: { name: 'queueing-kiosk-privacy-policy' },
  },
  {
    name: 'Services',
    route: { name: 'queueing-kiosk-services' },
  },
  {
    name: 'Patient Form',
    route: { name: 'queueing-kiosk-form' },
  },
  {
    name: 'Consent Form',
    route: { name: 'queueing-kiosk-consent-form' },
  },
  {
    name: 'Confirmation',
    route: { name: 'queueing-kiosk-confirmation' },
  },
];
const route = useRoute();
const router = useRouter();
const onGoBack = () => {
  router.push({ name: 'home' });
};
const onNextPage = (opts?: any) => {
  try {
    const currentIndex = pages.findIndex(v => v.route.name === route.name);
    const nextPage = pages[currentIndex + 1] || pages[0];
    router.push({
      name: nextPage.route.name,
      query: {
        ...route.query,
        ...opts?.query,
      },
    });
  } catch (error) {
    console.error('Failed to navigate to next page', error);
  }
};
const onPrevPage = (opts?: any) => {
  const currentIndex = pages.findIndex(v => v.route.name === route.name);
  const prevPage = pages[currentIndex - 1] || pages[0];
  router.push({
    name: prevPage.route.name,
    query: {
      ...route.query,
      ...opts?.query,
    },
  });
};

const { data: queue, handleEnqueue: queueItemEnqueue } = useQueue(toRef(props, 'queueId'));
provide('queue-kiosk-workspace', {
  queue,
  queueItemEnqueue,
  onNextPage,
  onPrevPage,
  qItemData: readonly(qItemData),
  resetQItemData,
  setQItemDataField,
});

// queue details
const queueName = computed(() => queue.value?.name);

// time/date
const now = useNow();
const date = computed(() => formatDate(now.value, 'EEEE, MMMM dd, yyyy'));
const time = computed(() => formatDate(now.value, 'hh:mm:ss a'));

// announcement
const { data: marqueeConfig } = useKioskMarquee();
const announcementMessage = computed(
  () => marqueeConfig.value?.enabled !== false && marqueeConfig.value?.message,
);
</script>

<template>
  <Blank>
    <template #header>
      <header class="flex items-center justify-between px-4 py-2 text-white bg-sky-800">
        <Label class="text-2xl hidden md:flex">Get Your Number Here</Label>
        <Label class="text-lg md:text-lg">
          {{ queueName }}
        </Label>
        <div class="flex flex-col gap-1 items-end">
          <Label class="text-lg md:text-lg">
            {{ date }}
          </Label>
          <Label class="text-lg md:text-lg">
            {{ time }}
          </Label>
        </div>
      </header>
      <KioskAnnouncementBanner v-if="announcementMessage" :message="announcementMessage" />
    </template>

    <div v-if="!queue" class="flex flex-col gap-6 mt-10">
      <!-- <div class="flex justify-center">
        <Image
          alt="Image"
          :src="emptyImage"
          width="200"
          height="100"
          class="object-cover rounded-md"
        />
      </div> -->
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-2 items-center">
          <h3 class="font-semibold leading-none tracking-tight text-zinc-600 text-lg">
            No queue selected
          </h3>
          <p class="text-sm text-zinc-500 max-w-md flex text-center">
            Please select a queue to start
          </p>
        </div>
        <div class="flex justify-center items-center h-full">
          <Button size="sm" type="button" variant="default" @click="onGoBack()"> Go back </Button>
        </div>
      </div>
    </div>

    <RouterView v-else />
  </Blank>
</template>
