<script setup lang="ts">
import { Blank } from '@lfh/ui/layouts/blank';
import { Page } from '@lfh/ui/layouts/page';
import { useActiveFacility } from '#/composables/facility';
import { computed, toRef } from 'vue';
import { useNow } from '@vueuse/core';
import { formatDate } from '@lfh/ui/utils';
import { useKioskMarquee } from '#/composables/registration';
import { KioskAnnouncementBanner } from '@lfh/ui/components/registration/kiosk';
import { useQueueBoard, useConfig } from '#/composables/queueing';
import { QueueBoard } from '@lfh/ui/components/registration/queue-board';

const props = withDefaults(
  defineProps<{
    queueIds: string[];
    layout?: string;
  }>(),
  {
    layout: '1x4',
  },
);

// facility details
const { data: facility } = useActiveFacility();
const facilityLogo = computed(() => facility.value?.logo);
const facilityName = computed(() => facility.value?.name || 'Unknown Facility');

// time/date
const now = useNow();
const date = computed(() => formatDate(now.value, 'EEEE, MMMM dd, yyyy'));
const time = computed(() => formatDate(now.value, 'hh:mm:ss a'));

// announcement
const { data: marqueeConfig } = useKioskMarquee();
const announcementMessage = computed(
  () => marqueeConfig.value?.enabled !== false && marqueeConfig.value?.message,
);

// queues
const { data: queuesOrig } = useQueueBoard(toRef(props, 'queueIds'), { pollingInterval: 1000 });
const queues = computed(() => queuesOrig.value?.map(({ queue, items }) => ({ ...queue, items })));

// config
const { data: queueConfig } = useConfig();
</script>

<template>
  <Blank>
    <template #header>
      <header class="flex-none">
        <!-- Toolbar -->
        <div class="bg-white border-b px-4 py-2 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div
              v-if="facilityLogo"
              class="w-10 h-10 rounded-full bg-gray-100 flex-shrink-0 overflow-hidden"
            >
              <img :src="facilityLogo" :alt="facilityName" class="w-full h-full object-cover" />
            </div>
            <div
              v-else
              class="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 text-lg font-semibold"
            >
              {{ facilityName.charAt(0) }}
            </div>
            <div>
              <div class="text-sm font-medium text-gray-500">Welcome to</div>
              <h1 class="text-2xl font-bold text-gray-700">
                {{ facilityName }}
              </h1>
            </div>
          </div>
          <div class="flex items-center">
            <div class="text-right">
              <div class="text-3xl font-bold text-gray-700">
                {{ time }}
              </div>
              <div class="text-base text-gray-500">
                {{ date }}
              </div>
            </div>
          </div>
        </div>
      </header>
    </template>

    <Page class="flex-1 overflow-hidden w-full p-0">
      <QueueBoard
        :queues="queues"
        :layout="layout"
        :display-type="queueConfig?.queueItemDisplayFormat"
      />
    </Page>

    <template #footer>
      <KioskAnnouncementBanner v-if="announcementMessage" :message="announcementMessage" />
    </template>
  </Blank>
</template>

<style scoped>
:deep(.page-content) {
  max-width: 100%;
  overflow-x: hidden;
}
</style>
