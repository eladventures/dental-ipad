<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { KioskHmoClinicWorkflow } from '@lfh/ui/components/registration/kiosk';
import { useKioskHmoWorkflow } from '#/composables/registration';
import { useHmos } from '#/composables/organizations';
import { toFieldConfigOptions } from '#/composables/utils';

const { data, handleUpdate } = useKioskHmoWorkflow({
  toastActions: true,
  select: item => ({
    configKiosk: { insuranceWorkflow: !!item?.enabled },
    configInsurer: item?.insurer,
  }),
  parseCreate: item => ({
    enabled: item?.configKiosk?.insuranceWorkflow,
    ...(item?.configInsurer && {
      insurer: {
        id: item.configInsurer.id,
        name: item.configInsurer.name,
      },
    }),
  }),
});
const hmosopts = toFieldConfigOptions(useHmos());
</script>

<template>
  <Page title="Advanced Configuration" subtitle="Configure advanced kiosk settings and behavior">
    <KioskHmoClinicWorkflow :insurers="hmosopts" :model-value="data" @submit="handleUpdate" />
  </Page>
</template>
