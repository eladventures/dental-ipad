<script setup lang="ts">
import { Sidebar } from '@lfh/ui/components/ui/sidebar';
import { toast } from '@lfh/ui/components/data/toast';
import { ref, onMounted } from 'vue';
import { useTelehealth } from '#/composables/telehealth';
import { Button } from '@lfh/ui/components/ui/button';
import { Video } from 'lucide-vue-next';

const mountPoint = ref();
const { open: sidebarRightOpen, room, status, startCall } = useTelehealth();

const onStartCall = async () => {
  await startCall({
    mountPoint: mountPoint.value,
    events: {
      videoConferenceJoined: () => {
        // toast.success('Joined call');
      },
      videoConferenceLeft: () => {
        // toast.success('Left call');
      },
    },
  }).catch(error => {
    toast.error(`Failed to start call. ${error.message}`);
  });
};

onMounted(() => onStartCall());
</script>

<template>
  <Sidebar v-if="sidebarRightOpen" class="min-w-[480px] h-screen" side="right" collapsible="none">
    <div v-if="status === 'idle'" class="flex flex-col items-center gap-4 p-4 w-[480px]">
      <div class="flex flex-col items-center text-center text-muted-foreground mb-4">
        <Video class="text-3xl" />
        <p>No active call</p>
      </div>

      <!-- v-if="room?.room" -->
      <Button @click="onStartCall()"> Start call </Button>
    </div>

    <div id="telehealth-mount-point" ref="mountPoint" style="height: 100%; width: 100%" />
  </Sidebar>
</template>
