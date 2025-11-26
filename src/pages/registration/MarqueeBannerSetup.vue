<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { KioskMarqueeBanner } from '@lfh/ui/components/registration/kiosk';
import { useKioskMarquee } from '#/composables/registration';

const { data, handleUpdate } = useKioskMarquee({ toastActions: true });
</script>

<template>
  <Page title="Marquee Banner" subtitle="Configure scrolling announcements and messages">
    <KioskMarqueeBanner :model-value="data" @submit="handleUpdate" />
  </Page>
</template>
