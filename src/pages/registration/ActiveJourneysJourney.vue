<script setup lang="ts">
import { ActiveJourney } from '@lfh/ui/components/registration/active-journey';
import { computed, toRef } from 'vue';
import { Page } from '@lfh/ui/layouts/page';
import { toast } from '@lfh/ui/components/data/toast';
import { useInvoice } from '#/composables/billing';
import { useQueueItem, useQueueItems } from '#/composables/queueing';
import type { Consent } from '@lfh/ui/components/queueing/item/types';

const props = defineProps<{
  queueItemId: string;
}>();

const queueItemId = toRef(props, 'queueItemId');

const { data: queueItemOrig, handleUpdate } = useQueueItem(queueItemId, { toastActions: true });

// Get the active queue item for the patient
const filter = computed(() => ({
  subject: queueItemOrig.value?.subject?.id,
  status: 'active',
  trail: queueItemOrig.value?.trail,
}));
const { data: activeQueueItem } = useQueueItem(filter);

// Get the actual trail for the patient
const actualTrailFilter = computed(() => ({
  subject: queueItemOrig.value?.subject?.id,
  trail: queueItemOrig.value?.trail,
}));
const { data: actualTrailResult } = useQueueItems(actualTrailFilter);
const actualTrail = computed(() => actualTrailResult.value?.data);

// Get the planned trail for the patient
const plannedTrail = computed(() => queueItemOrig.value?.metadata?.trailToCreate);

// Get the queue trail for the patient
const queueTrail = computed(() => {
  if (queueItemId.value !== activeQueueItem.value?.id) {
    console.log('Returning actual trail', actualTrail.value);
    // Sort actual trail by weight (order is auto-generated)
    return actualTrail.value?.sort((a, b) => {
      const aWeight = a.weight || 0;
      const bWeight = b.weight || 0;
      return aWeight - bWeight;
    });
  }
  console.log('Returning planned trail', plannedTrail.value);
  // Sort planned trail by weight (order is auto-generated)
  return plannedTrail.value?.sort((a, b) => {
    const aWeight = a.weight || 0;
    const bWeight = b.weight || 0;
    return aWeight - bWeight;
  });
});

const quotationId = computed(() => queueItemOrig.value?.metadata?.billingQuotation);
const { data: quotation, handleCreate: handleCreateQuotation } = useInvoice(quotationId);
const queueItem = computed(() => {
  if (!queueItemOrig.value) return queueItemOrig.value;
  return {
    ...queueItemOrig.value,
    metadata: {
      ...queueItemOrig.value.metadata,
      billingQuotation:
        quotationId.value === quotation.value?.id ? quotation.value : quotationId.value,
    },
  };
});
const patient = computed(() => queueItem.value?.subject);
const fullName = computed(() =>
  patient.value?.name?.firstName && patient.value?.name?.lastName
    ? `${patient.value.name.firstName} ${patient.value.name.lastName}`
    : 'Unknown',
);

const handleSaveConsentForm = (consents: Consent[]) => {
  // Only update the metadata.consents field
  handleUpdate({
    metadata: {
      consents,
    },
  });
};

const services = computed(() =>
  queueItem.value?.metadata?.trailToCreate?.map(q => q?.metadata?.service).filter(Boolean),
);
const handleGenerateQuotation = async () => {
  try {
    if (!services.value?.length) return;
    const data = {
      subject: patient.value,
      tags: ['quotation'],
      items: services.value.map(s => ({
        type: 'service',
        ref: s.id,
      })),
    };
    const quotation = await handleCreateQuotation(data);
    await handleUpdate({
      metadata: {
        billingQuotation: quotation.id,
      },
    });
  } catch (error) {
    console.error('Failed to generate quotation', error);
    toast.error(`Failed to generate quotation. ${error.message}`);
  }
};
</script>

<template>
  <Page
    :title="`${fullName}'s Journey`"
    subtitle="View and track the progress of active patient journey"
  >
    <ActiveJourney
      :queue-item="queueItem"
      :active-queue-item="activeQueueItem"
      :queue-trail="queueTrail"
      @save-consent-form="handleSaveConsentForm"
      @generate-quotation="handleGenerateQuotation"
    />
  </Page>
</template>
