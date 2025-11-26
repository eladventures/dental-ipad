<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { ClassicViewConfig } from '@lfh/ui/components/emr/records-config';
import { toast } from '@lfh/ui/components/data/toast';
import { useMyAccountConfig } from '#/composables/myaccounts';
import { computed } from 'vue';

const { data, handleSave } = useMyAccountConfig();
const modelValueEncounter = computed(
  () => data.value?.recordGroupsArrangement['classic/encounter'],
);
const modelValuePlan = computed(() => data.value?.recordGroupsArrangement['classic/plan']);
const modelValueAttachments = computed(
  () => data.value?.recordGroupsArrangement['classic/attachment'],
);

const onUpdateConfig = async (groupId: string, data: any[]) => {
  data = Object.fromEntries(
    data.map(conf => [
      [groupId, conf.key].join('/'),
      {
        visible: conf.visible,
        order: conf.order,
      },
    ]),
  );
  try {
    await handleSave({
      recordGroupsArrangement: data,
    });
    toast.success('Updated arrangement');
  } catch (error) {
    console.error('Failed to update config', error);
    toast.error(`Failed to update config. ${error.message}`);
  }
};
</script>

<template>
  <Page title="General View Setup" subtitle="Configure general EMR view settings and defaults">
    <ClassicViewConfig
      :model-value-encounter="modelValueEncounter"
      :model-value-plan="modelValuePlan"
      :model-value-attach="modelValueAttachments"
      @submit-encounter="onUpdateConfig('classic/encounter', $event)"
      @submit-plan="onUpdateConfig('classic/plan', $event)"
      @submit-attach="onUpdateConfig('classic/attachment', $event)"
    />
  </Page>
</template>
