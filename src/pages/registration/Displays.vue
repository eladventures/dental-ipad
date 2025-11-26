<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { Label } from '@lfh/ui/components/ui/label';
import { Button } from '@lfh/ui/components/ui/button';
import { SearchMenu } from '@lfh/ui/components/data/search';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@lfh/ui/components/ui/tooltip';
import { useQueues } from '@lfh/sdk/queueing';
import { useRouter } from 'vue-router';
import { ref } from 'vue';
import { useClinicAttendance } from '#/composables/attendance';

// Get clinic attendance status
const { isClinicOpen } = useClinicAttendance();

const {
  search: searchKioskQueues,
  items: kioskQueues,
} = useQueues({
  query: {
    type: { $in: ['receptionist'] },
  },
});

const router = useRouter();
const openInNewTab = routedata => {
  const route = router.resolve(routedata);
  if (!route.href) return;
  globalThis.open(route.href, '_blank');
};

const queue = ref(null);
const onOpenKiosk = () => {
  if (!queue.value) return;
  openInNewTab({
    name: 'queueing-kiosk',
    params: { queueId: queue.value.id },
  });
};


const {
  search: searchBoardQueues,
  items: boardQueues,
} = useQueues();
const queues = ref([]);
const layouts = Object.freeze(['1x4', '2x4', '3x4']).map(layout =>
  Object.freeze({
    id: layout,
    title: layout,
  }),
);
const layout = ref(null);
const onSelectAllQueues = async () => {
  queues.value = boardQueues.value;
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
    subtitle="Optimize your facility’s flow—set up the Registration Kiosk and Queue Displays"
  >
    <div class="h-screen flex flex-col gap-10 bg-card">
      <div class="flex flex-col">
        <div>
          <Label class="text-2xl">Registration Kiosk</Label>
          <p>Set up a kiosk for your patients to register and get a queue number by themselves.</p>
          <div class="flex gap-2 mt-4">
            <SearchMenu
              v-model="queue"
              v-model:search="searchKioskQueues"
              placeholder="Search Queues"
              trigger-class="w-full"
              :options="kioskQueues"
              option-value="id"
              option-label="name"
              return-object
              container-class="w-[400px]"
            />
            <TooltipProvider>
              <Tooltip :disabled="isClinicOpen">
                <TooltipTrigger as-child>
                  <div>
                    <Button :disabled="!isClinicOpen" @click="onOpenKiosk()"> Open Kiosk </Button>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Clinic is closed. Please open the clinic to access the kiosk.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
        <div />
      </div>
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
            />
            <SearchMenu
              v-model="queues"
              v-model:search="searchBoardQueues"
              multiple
              placeholder="Select Queues"
              trigger-class="w-full"
              :options="boardQueues"
              option-value="id"
              option-label="name"
              return-object
              container-class="w-[400px]"
            />
            <div class="flex justify-end gap-2">
              <Button variant="outline" @click="onSelectAllQueues()"> Select All Queues </Button>
              <TooltipProvider>
                <Tooltip :disabled="isClinicOpen">
                  <TooltipTrigger as-child>
                    <div>
                      <Button :disabled="!isClinicOpen" @click="onOpenQueueBoard()"> Open Queue Board </Button>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Clinic is closed. Please open the clinic to access the queue board.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Page>
</template>
