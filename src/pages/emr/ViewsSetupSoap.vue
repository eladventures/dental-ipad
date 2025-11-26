<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { SoapViewConfig } from '@lfh/ui/components/emr/records-config';
import { toast } from '@lfh/ui/components/data/toast';
import { useMyAccountConfig } from '#/composables/myaccounts';
import { computed } from 'vue';

const { data, handleSave } = useMyAccountConfig();
const modelValueSO = computed(() => data.value?.recordGroupsArrangement['soap/so']);
const modelValueA = computed(() => data.value?.recordGroupsArrangement['soap/a']);
const modelValueP = computed(() => data.value?.recordGroupsArrangement['soap/p']);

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
  <Page title="Soap View Setup" subtitle="Configure soap view settings">
    <SoapViewConfig
      :model-value-subj-obj="modelValueSO"
      :model-value-assessment="modelValueA"
      :model-value-plan="modelValueP"
      @submit-subj-obj="onUpdateConfig('soap/so', $event)"
      @submit-assessment="onUpdateConfig('soap/a', $event)"
      @submit-plan="onUpdateConfig('soap/p', $event)"
    />
  </Page>
</template>
