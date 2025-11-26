<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page';
import { Clock, Profile as ClockProfile } from '@lfh/ui/components/hr/clocks';
import { ref, computed } from 'vue';
import { useMemberAttendance } from '#/composables/hris';
import { fromRawPerson } from '#/composables/person';
import { useSdk } from '@lfh/sdk/core';
import { useActiveOrganization } from '@lfh/sdk/organizations';
import { useCurrentUser } from '@lfh/sdk/auth';
import { useOtpAuth } from '#/composables/auth';
import { toast } from '@lfh/ui/components/data/toast';

const membership = ref(null);
const membershipId = computed(() => membership.value?.id);

const sdk = useSdk();
const activeOrganization = useActiveOrganization();
const currentUser = useCurrentUser();
const { authnWithOtp } = useOtpAuth();

const clockInitialValue = computed(() => ({
  email: currentUser.value?.email || '',
}));

const onAuthenticate = async (creds: { email: string; password: string }) => {
  try {
    // Use Better Auth with OTP support
    await authnWithOtp(creds.email, creds.password);

    // Get organization membership
    const mem = await sdk.get('organization-members', {
      organization: activeOrganization.value?.id,
      uid: currentUser.value?.uid,
    });

    membership.value = {
      ...fromRawPerson(mem),
      uid: mem.uid,
      organization: mem.organization,
    };

    await handleRefetch();
  } catch (error: any) {
    // Don't show error for cancelled OTP
    if (error.code === 'auth/otp-cancelled') {
      return;
    }
    console.error('Failed to authenticate:', error);
    toast.error(`Failed to authenticate. ${error.message || ''}`);
  }
};

const { data, handleRefetch, toggleAttendance } = useMemberAttendance(membershipId, {
  handleCreate: (payload: any) => sdk.create('clocks', payload),
  handleUpdate: (item: any, payload: any) => sdk.patch('clocks', item.id, payload),
});

const toggleAction = async () => {
  const label = !data.value ? 'clocked in' : 'clocked out';
  try {
    await toggleAttendance();
    toast.success(`Successfully ${label}!`);
    membership.value = null;
  } catch (error: any) {
    console.error('Failed to toggle attendance:', error);
    toast.error(`Failed to ${label}!`);
  }
};
</script>

<template>
  <Page
    title="Clock In/Out"
    subtitle="Clock in or out of your organization"
    description="Use this interface to record your attendance by clocking in at the beginning of your shift and clocking out when you're done for the day at your organization"
  >
    <div class="flex flex-col h-full items-center justify-center">
      <template v-if="!membershipId">
        <Clock :initial-value="clockInitialValue" @submit="onAuthenticate" />
      </template>
      <template v-else>
        <ClockProfile :membership="membership" :clock="data" @clock-in-out="toggleAction" />
      </template>
    </div>
  </Page>
</template>
