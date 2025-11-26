<script setup lang="ts">
import { RouterView, useRouter, useRoute } from 'vue-router';
import {
  DollarSign,
  Users,
  // CalendarCheck,
  // ClipboardPenLine,
} from 'lucide-vue-next';
import { Tabs } from '@lfh/ui/components/data/tabs';
import { useEncounterWorkspace } from '#/composables/emr.encounter.workspace';
import { provide } from 'vue';
import { confirm } from '@lfh/ui/components/data/alert';
import { toast } from '@lfh/ui/components/data/toast';
import { Button } from '@lfh/ui/components/ui/button';

const props = withDefaults(
  defineProps<{
    tab?: string;
    encounterId?: string;
    routeNamePrefix?: string;
  }>(),
  {
    tab: 'billing',
    routeNamePrefix: 'emr-encounter-create-wizard',
  },
);

// workspace utility
const {
  encounter,
  activeEncounter,
  handleEncounterEnd,
  encounters,
  patient,
  handlePatientArchive,
  handlePatientMerge,
  generatePatientQrCode,
  records,
  propsByRecordType,
  recordGroupsArrangement,
  onRecordCreate,
  onRecordUpdate,
  onRecordDelete,
} = useEncounterWorkspace(props);
provide('encounter-workspace', {
  patient,
  handlePatientArchive,
  handlePatientMerge,
  generatePatientQrCode,
  encounter,
  activeEncounter,
  encounters,
  handleEncounterEnd,
  records,
  propsByRecordType,
  recordGroupsArrangement,
  onRecordCreate,
  onRecordUpdate,
  onRecordDelete,
});

const route = useRoute();
const router = useRouter();
const tabs = [
  {
    name: 'billing',
    label: 'Billing',
    icon: DollarSign,
    route: { push: 'billing' },
  },
  {
    name: 'records',
    label: 'Records',
    icon: Users,
    route: { push: 'records' },
  },
  // {
  //   name: 'laboratory',
  //   label: 'Laboratory',
  //   icon: CalendarCheck,
  //   route: { push: 'laboratory' },
  // },
  // {
  //   name: 'radiology',
  //   label: 'Radiology',
  //   icon: ClipboardPenLine,
  //   route: { push: 'radiology' },
  // },
];
const onTabChange = (tabName: string) => {
  const tab = tabs.find(t => t.name === tabName);
  if (!tab) return;
  router.push({
    name: props.routeNamePrefix + '-' + tab.route.push,
    query: route.query,
    params: route.params,
  });
};
const onEndEncounter = async () => {
  const confirmed = await confirm('Are you sure you want to end the encounter?');
  if (!confirmed) return;
  try {
    await handleEncounterEnd!();
    await router.push({
      name: 'emr-patient-encounters',
      params: { id: patient!.value.id },
    });
  } catch (error) {
    console.error('Failed to end encounter', {
      type: error.type,
      code: error.code,
      errors: error.errors,
      res: error.res,
    });
    // check if due to queue items
    if (error.res?.data?.code === 'medical-encounter/patient-in-queue') {
      const confirmed = await confirm(
        'Are you sure you want to end the encounter? There are still active queues.',
      );
      if (!confirmed) return;
      await handleEncounterEnd!({ force: true });
      return;
    }
    toast.error(`Failed to end encounter. ${error.message}`);
  }
};
</script>

<template>
  <Tabs :items="tabs" :model-value="tab" tabs-class="w-full mr-4" @update:model-value="onTabChange">
    <template #right>
      <Button v-if="encounter && !encounter.finishedAt" @click="onEndEncounter">
        End Encounter
      </Button>
    </template>
    <RouterView />
  </Tabs>
</template>
