<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import {
  SetupUniqueUrl,
  SetupCalendar,
  SetupPaymentGateway,
  SetupPublish,
} from '@lfh/ui/components/booking';
import { useRouter, useRoute } from 'vue-router';
import { ref, computed } from 'vue';
import { useActiveFacility } from '#/composables/facility';
import { usePaymentProvider, usePublishingEntry } from '#/composables/bookings';

// setup unique url
const { data: setupUrlData, handleUpdate: onSetUrl } = useActiveFacility({
  toastActions: true,
  select: v => ({
    url: v?.websiteId,
  }),
  parseCreate: v => ({
    websiteId: v.url,
  }),
});
const setupUrlDone = computed(() => !!setupUrlData.value?.url);

// setup calendar
const route = useRoute();
const router = useRouter();
const setupEventsDone = ref(true);
const setupSchedulesDone = ref(true);
const setupCalendarDone = computed(() => setupEventsDone.value && setupSchedulesDone.value);
const onSetupEvents = () => {
  router.push({
    name: 'settings-booking-event-types',
    query: {
      from: route.path,
    },
  });
};
const onSetupSchedules = () => {
  router.push({
    name: 'settings-booking-schedules',
    query: {
      from: route.path,
    },
  });
};

// setup payment gateway
const {
  data: setupPaymentGatewayData,
  handleSave: onSetupPaymentGateway,
  handleDelete: onRemovePaymentGateway,
} = usePaymentProvider({
  toastActions: true,
  select: v =>
    v?.provider && {
      id: v.id,
      paymentGateway: v.provider,
    },
  parse: v => ({
    provider: v.paymentGateway,
    secret: v.apiKey,
  }),
});
const setupPaymentGatewayDone = computed(() => !!setupPaymentGatewayData.value);

// publish
const {
  data: setupProfilePublished,
  handleCreate: onPublishProfile,
  handleDelete: onUnpublishProfile,
} = usePublishingEntry({
  toastActions: true,
});
const published = computed(() => !!setupProfilePublished.value?.id);
const setupProfileDone = computed(
  () => setupUrlDone.value && setupCalendarDone.value && setupPaymentGatewayDone.value,
);
</script>

<template>
  <Page title="Booking Setup" subtitle="Configure booking system settings and defaults">
    <SetupUniqueUrl :setup-done="setupUrlDone" :model-value="setupUrlData" @submit="onSetUrl" />
    <SetupCalendar :setup-done="setupCalendarDone" :on-setup-events :on-setup-schedules />
    <SetupPaymentGateway
      :setup-done="setupPaymentGatewayDone"
      :model-value="setupPaymentGatewayData"
      @submit="onSetupPaymentGateway"
      @remove="onRemovePaymentGateway"
    />
    <SetupPublish
      :setup-done="setupProfileDone"
      :published="published"
      @publish-profile="onPublishProfile"
      @unpublish-profile="onUnpublishProfile"
    />
  </Page>
</template>
