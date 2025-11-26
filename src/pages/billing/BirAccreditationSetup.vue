<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { useFormFromItemService } from '@lfh/sdk/core';
import { useActiveOrganizationBillingBirAccreditation as useItem } from '@lfh/sdk/billing';
import { CreateBIRAccreditationForm } from '@lfh/ui/components/billing/accreditation';
import { toast } from '@lfh/ui/components/data/toast';

const { item, ...props } = useFormFromItemService(useItem(), {
  onFailed: error => toast.error(`Failed to save BIR accreditation. ${error.message}`),
  onCreated: () => toast.success('BIR accreditation created successfully'),
  onUpdated: () => toast.success('BIR accreditation updated successfully'),
});
</script>

<template>
  <Page title="BIR Accreditation" subtitle="Configure BIR accreditation settings and requirements">
    <CreateBIRAccreditationForm :model-value="item" v-bind="props" />
  </Page>
</template>
