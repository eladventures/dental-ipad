<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { Button } from '@lfh/ui/components/ui/button';
import { inject, computed } from 'vue';
import { Label } from '@lfh/ui/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@lfh/ui/components/ui/avatar';
import { useActiveFacility } from '#/composables/facility';
import { KioskQrCode } from '@lfh/ui/components/registration/kiosk';
import { useAuth } from '@lfh/sdk/auth';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@lfh/ui/components/ui/tooltip';
import { ArrowRightIcon } from 'lucide-vue-next';
// kiosk workspace
const { onNextPage, resetQItemData, qItemData } = inject('queue-kiosk-workspace', {}) as any;

// facility details
const { data: facility } = useActiveFacility();
const facilityLogo = computed(() => facility.value?.logo);
const facilityName = computed(() => facility.value?.name || 'Unknown Facility');

const { generateAPIToken } = useAuth();
const handleQrCodeGeneration = async () => {
  const token = await generateAPIToken({ organization: facility.value.id }, { expiresIn: '7d' });
  const link = new URL(globalThis.location.href);
  link.searchParams.append('token', token);
  return link.toString();
};

const onGetStarted = () => {
  resetQItemData();
  onNextPage();
};
</script>

<template>
  <Page class="h-full">
    <div class="h-full flex justify-center items-start md:items-center">
      <div class="flex flex-col gap-6 items-center">
        <!-- Facility Logo and Name -->
        <Avatar class="w-[150px] h-[150px] shadow-md">
          <AvatarImage :src="facilityLogo" alt="Facility Logo" />
          <AvatarFallback class="text-4xl bg-primary/10 text-primary">{{
            facilityName?.charAt(0)
          }}</AvatarFallback>
        </Avatar>

        <Label class="text-2xl space-x-2 text-center">
          Welcome to
          <Label class="text-2xl font-semibold text-primary">{{ facilityName }}</Label>
        </Label>

        <Label class="text-4xl text-center"
          >Let's get started. <br />
          Is this your first visit?</Label
        >

        <!-- Action Buttons -->
        <div class="flex justify-center items-center gap-4 flex-col md:flex-row">
          <Button
            size="lg"
            variant="default"
            class="h-14 text-lg font-medium"
            @click="onGetStarted()"
          >
            Get Started
            <ArrowRightIcon class="w-8 h-8 ml-2" />
          </Button>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <KioskQrCode
                  :generate-qr-code="handleQrCodeGeneration"
                  class="h-14 p-2 border rounded-lg hover:bg-slate-50 transition-colors"
                />
              </TooltipTrigger>
              <TooltipContent side="bottom" class="p-2 bg-slate-800 text-white">
                <p>Scan to answer questions from your phone</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <!-- Help Text -->
        <p class="text-sm text-slate-500 text-center mt-1">
          Our staff is available if you need any assistance
        </p>
      </div>
    </div>
  </Page>
</template>
