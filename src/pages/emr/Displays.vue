<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { Label } from '@lfh/ui/components/ui/label';
import { Button } from '@lfh/ui/components/ui/button';
import { SearchMenu } from '@lfh/ui/components/data/search';
import { useQueues } from '@lfh/sdk/queueing';
import { useRouter } from 'vue-router';
import { ref } from 'vue';
import { useActiveOrganizationMembership } from '@lfh/sdk/organizations';

const activeMembership = useActiveOrganizationMembership();

const { search, items } = useQueues({
  query: {
    type: { $in: ['doctor', 'nurse', 'therapist'] },
    $memberWriteAllowed: activeMembership.value?.id,
  },
});

const router = useRouter();
const openInNewTab = routedata => {
  const route = router.resolve(routedata);
  if (!route.href) return;
  globalThis.open(route.href, '_blank');
};


const queues = ref([]);
const layouts = Object.freeze(['1 x 4', '2 x 4', '3 x 4']).map(layout =>
  Object.freeze({
    id: layout,
    title: layout,
  }),
);
const layout = ref(null);
const onSelectAllQueues = async () => {
  queues.value = items.value;
};
const onOpenQueueBoard = () => {
  if (!layout.value) return;
  if (!queues.value.length) return;
  openInNewTab({
    name: 'queueing-board',
    query: {
      layout: layout.value.id,
      queues: queues.value.map(queue => queue.id).join(','),
    },
  });
};
</script>

<template>
  <Page
    title="Queue Displays"
    subtitle="Optimize your facility’s flow—set up Queue Displays"
  >
    <div class="h-screen flex flex-col bg-card">
      <div class="flex flex-col">
        <div>
          <Label class="text-2xl">Queue Board</Label>
          <p>Manage and display your queues through an external monitor or TV.</p>
        </div>
        <div>
          <div class="flex gap-2 mt-4 flex-col">
            <SearchMenu
              v-model="layout"
              search-internal
              placeholder="Select Layout"
              trigger-class="w-full"
              :options="layouts"
              option-value="id"
              option-label="title"
              return-object
              container-class="w-[400px]"
              dropdown-class="w-[400px]"
            />
            <SearchMenu
              v-model="queues"
              v-model:search="search"
              multiple
              placeholder="Select Queues"
              trigger-class="w-full"
              :options="items"
              option-value="id"
              option-label="name"
              return-object
              container-class="w-[400px]"
              dropdown-class="w-[400px]"
            />
            <div class="flex justify-end gap-2">
              <Button variant="outline" @click="onSelectAllQueues()"> Select All Queues </Button>
              <Button @click="onOpenQueueBoard()"> Open Kiosk </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Page>
</template>
